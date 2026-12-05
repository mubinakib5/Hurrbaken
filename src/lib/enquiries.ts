import { enquiryEndpoint, intakeKey } from "./config";

export type Locale = "nl" | "en";
export type EnquiryStatus = "new" | "contacted" | "in_review" | "completed" | "archived";
export type PropertyDetails = {
  type: string;
  address: string;
  postcode: string;
  city: string;
  size: number;
  units: number;
  rental_status: string;
  rented_units: number;
  monthly_rent: number | null;
  condition: string;
  contact_preference: string;
};
export type Enquiry = {
  id: string;
  source: "property" | "contact";
  name: string;
  email: string;
  phone: string | null;
  locale: Locale;
  status: EnquiryStatus;
  subject: string | null;
  message: string | null;
  property_data: PropertyDetails | null;
  notes: string;
  is_demo: boolean;
  consent_at: string;
  created_at: string;
  updated_at: string;
};
export type EnquiryInput = {
  id: string;
  source: "property" | "contact";
  locale: Locale;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message?: string;
  property_data?: PropertyDetails;
  consent: boolean;
  public_demo: true;
  website: string;
};
export const referenceFor = (id: string) => `HB-${id.slice(0, 8).toUpperCase()}`;

export async function submitEnquiry(input: EnquiryInput): Promise<string> {
  if (!enquiryEndpoint || !intakeKey) throw new Error("not_configured");
  const response = await fetch(enquiryEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: intakeKey,
      Authorization: `Bearer ${intakeKey}`,
    },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(20_000),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(response.status === 429 ? "rate_limit" : "submission_failed");
  if (!result || result.id !== input.id) throw new Error("submission_failed");
  return result.id;
}

export const submissionMessage = (error: unknown, locale: Locale) => {
  const code = error instanceof Error ? error.message : "";
  if (code === "rate_limit")
    return locale === "nl"
      ? "U heeft meerdere aanvragen verstuurd. Probeer het over een tijdje opnieuw."
      : "You have sent several requests. Please try again a little later.";
  return locale === "nl"
    ? "Verzenden is niet gelukt. Uw gegevens staan er nog. Probeer het opnieuw."
    : "We could not send your request. Your details are still here. Please try again.";
};
