# Supabase setup

The public website is a static React application. Supabase provides form intake, persistent enquiries, public review records and optional staff authentication.

For a quick review, [open the hosted public CRM](https://huurbaken-pink.vercel.app/crm). No local setup or password is needed. The configuration steps below are for local development or a separate backend.

## Connect an existing environment

For the supplied review environment, request the three **public** configuration values from the project maintainer and add them to `.env.local` using `.env.example` as a template. Leave `VITE_CRM_PUBLIC_DEMO=true` for password-free review access.

The repository intentionally does not include `.env.local`, Supabase access tokens, database passwords or service-role keys.

## Provision a separate project

Use a dedicated Supabase project. From the repository root, with the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started) installed:

```sh
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push --dry-run
supabase db push
supabase functions deploy huurbaken-enquiry
```

Review the migration before applying it. It creates the project's tables, functions, indexes and access policies and adds three explicitly fictional review records. Do not re-run the SQL manually against an already provisioned database.

Copy the project API URL, publishable key and legacy public `anon` JWT from the project's API settings into `.env.local`. The intake function currently has `verify_jwt = true` in `supabase/config.toml`, so it uses the **legacy public anon JWT** for invocation; do not substitute an `sb_publishable_…` key for `VITE_SUPABASE_INTAKE_KEY`.

Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to hosted Edge Functions. These are server-side values and must not be added to frontend `VITE_` variables.

Restart the frontend after changing its environment variables. For a static deployment, rebuild and redeploy it.

## Data flow

```text
Property or contact form
  -> POST /functions/v1/huurbaken-enquiry
  -> Server-side validation and consent/honeypot checks
  -> huurbaken_submit_enquiry RPC
  -> Private enquiry + anonymous public activity, saved together
  -> Confirmed enquiry ID returned to the website
  -> Success state with an HB-… reference
```

The intake accepts `POST` and CORS preflight `OPTIONS`. It validates the source, locale, UUID, contact details and property-specific fields. Property occupancy and unit counts must agree. Phone contact requires a phone number.

The request's `public_demo: true` field is a compatibility requirement of the current intake contract. It does **not** publish personal details. The server always writes actual submissions to the private enquiries table and creates a separate redacted public activity entry.

Request IDs provide idempotency for retries. The database limits intake to **20 requests per IP fingerprint per hour** and **8 per email per hour**. The IP fingerprint is hashed server-side. Exceeding a limit returns `429`; invalid payloads return `422`.

## Tables and access

| Table                             | Purpose                                   | Public review access                      |
| --------------------------------- | ----------------------------------------- | ----------------------------------------- |
| `huurbaken_enquiries`             | Complete property and contact submissions | None                                      |
| `huurbaken_public_crm`            | Fictional samples and redacted activity   | Read; status/note updates on samples only |
| `huurbaken_crm_members`           | Approved staff email addresses            | None                                      |
| `huurbaken_private.intake_limits` | Server-side rate-limit buckets            | None                                      |

Row Level Security and explicit database grants enforce access. Public visitors cannot insert records directly, edit identities or modify actual enquiries. Real public activity entries have no name, email, phone, message, address or property details.

The public and private tables have independent status/notes. Editing a sample in the public workspace does not change an actual enquiry. Full enquiry management belongs to the private staff workspace.

## Private staff access

To replace public review access with the staff CRM:

1. In Supabase Auth, enable the required email authentication method and configure the site's URL and allowed redirect URLs, including `/crm` on each approved host.
2. Add each approved staff email, lowercased, to `huurbaken_crm_members` using the Supabase dashboard or a trusted server-side connection. Do not add this ability to the public frontend.
3. Set `VITE_CRM_PUBLIC_DEMO=false`, then rebuild/redeploy or restart the development server.
4. Open `/crm`. Staff can use an email sign-in link/code, or a password if their Auth account already has one.
5. Confirm that an approved user can read full enquiries and update only status/notes. Confirm that an unapproved signed-in user is denied access.

Changing the frontend flag alone does not grant staff access; membership and database policies still apply. Keep those policies in place.

## Verify the connection

1. Open `/crm` in public review mode and confirm that the seeded samples load.
2. Change a sample's status or notes, save, refresh and verify persistence.
3. Submit a property enquiry and a contact message using synthetic test details.
4. Confirm that each successful submission returns a reference and appears as anonymous activity after refreshing the CRM.
5. As the project owner, check the corresponding complete records in the Supabase Table Editor under `huurbaken_enquiries`.
6. Verify that the same records do not expose their personal fields through the public CRM.

## Troubleshooting

| Symptom                                            | Check                                                                                               |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| CRM says it is being configured                    | Project URL and publishable key are present; restart/rebuild after changing them.                   |
| CRM cannot load records                            | Migration applied, project active, public table grants and RLS policies intact.                     |
| Submission cannot be sent                          | Intake URL, function deployment, legacy anon JWT and network response.                              |
| Intake returns `401`                               | `VITE_SUPABASE_INTAKE_KEY` matches the project's legacy anon JWT while JWT verification is enabled. |
| Intake returns `422`                               | Required fields, consent, empty honeypot, valid email, occupancy/unit counts and phone preference.  |
| Intake returns `429`                               | Rate limit reached; wait for the next hourly window.                                                |
| Staff account denied                               | Lowercased email is in `huurbaken_crm_members` and belongs to the signed-in account.                |
| `/crm` works through navigation but not on refresh | Configure the host's SPA fallback to `index.html`.                                                  |

## References

- [Deploy Edge Functions](https://supabase.com/docs/guides/functions/deploy)
- [Supabase CLI reference](https://supabase.com/docs/reference/cli/introduction)
- [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)
