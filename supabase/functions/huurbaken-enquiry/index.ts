import { createClient } from 'npm:@supabase/supabase-js@2.120.0';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};
const respond = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
const text = (value: unknown, max: number, min = 1): string => {
  if (typeof value !== 'string') throw new Error('invalid_input');
  const result = value.trim();
  if (result.length < min || result.length > max || result.includes('\0')) throw new Error('invalid_input');
  return result;
};
const choice = (value: unknown, choices: string[]) => {
  if (typeof value !== 'string' || !choices.includes(value)) throw new Error('invalid_input');
  return value;
};
const number = (value: unknown, min: number, max: number, integer = false) => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) throw new Error('invalid_input');
  return value;
};
const validate = (input: Record<string, unknown>) => {
  if (input.public_demo !== true || input.consent !== true || (input.website !== undefined && input.website !== '')) throw new Error('invalid_input');
  const id = text(input.id, 36);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new Error('invalid_input');
  const email = text(input.email, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('invalid_input');
  const common = { id, source: choice(input.source, ['property', 'contact']), locale: choice(input.locale, ['nl', 'en']), name: text(input.name, 120, 2), email, phone: input.phone ? text(input.phone, 40) : null };
  if (common.source === 'contact') return { ...common, subject: text(input.subject, 200), message: text(input.message, 5000) };
  const raw = input.property_data;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('invalid_input');
  const p = raw as Record<string, unknown>;
  const units = number(p.units, 1, 100000, true);
  const rental = choice(p.rental_status, ['fully', 'partly', 'vacant']);
  const rented = number(p.rented_units, 0, units, true);
  if ((rental === 'vacant' && rented !== 0) || (rental !== 'vacant' && rented < 1) || (rental === 'fully' && rented !== units)) throw new Error('invalid_input');
  const preference = choice(p.contact_preference, ['email', 'phone']);
  if (preference === 'phone' && !common.phone) throw new Error('invalid_input');
  return { ...common, property_data: {
    type: choice(p.type, ['apartment', 'house', 'building', 'portfolio', 'inherited']),
    address: text(p.address, 200), postcode: text(p.postcode, 16), city: text(p.city, 100),
    size: number(p.size, 0.01, 100000000), units, rental_status: rental, rented_units: rented,
    monthly_rent: p.monthly_rent === null ? null : number(p.monthly_rent, 0, 100000000),
    condition: choice(p.condition, ['maintained', 'maintenance', 'renovation']), contact_preference: preference,
  } };
};

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return respond(405, { error: 'method_not_allowed' });
  if (!request.headers.get('content-type')?.includes('application/json')) return respond(415, { error: 'invalid_content_type' });
  let enquiry;
  try {
    const raw = await request.text();
    if (raw.length > 20000) return respond(413, { error: 'request_too_large' });
    const input = JSON.parse(raw);
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('invalid_input');
    enquiry = validate(input);
  } catch { return respond(422, { error: 'invalid_input' }); }
  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) return respond(503, { error: 'unavailable' });
  const client = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${serviceKey}:${ip}`));
  const fingerprint = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  const { data, error } = await client.rpc('huurbaken_submit_enquiry', { p_enquiry: enquiry, p_fingerprint: fingerprint });
  if (error) {
    if (error.message.includes('intake_rate_limit')) return respond(429, { error: 'rate_limit' });
    console.error('Huurbaken intake failed', { code: error.code, enquiryId: enquiry.id });
    return respond(500, { error: 'submission_failed' });
  }
  return respond(200, { id: data });
});
