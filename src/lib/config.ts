export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
export const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
export const intakeKey = import.meta.env.VITE_SUPABASE_INTAKE_KEY as string | undefined;
export const enquiryEndpoint = supabaseUrl ? `${supabaseUrl}/functions/v1/huurbaken-enquiry` : null;
