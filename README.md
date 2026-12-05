# Huurbaken

A bilingual property acquisition website for owners considering the sale of rented residential property in Germany. Built with React, TypeScript, Vite and Supabase, it combines a clear public website with property enquiries, contact messages and an enquiry-management CRM.

**[Visit the live website](https://huurbaken-pink.vercel.app)** · **[Open the public CRM](https://huurbaken-pink.vercel.app/crm)** · [Request an offer](https://huurbaken-pink.vercel.app/bod-aanvragen)

![Huurbaken homepage with Lora headings, Manrope body text and evergreen branding](docs/images/homepage.webp)

[Getting started](#getting-started) · [CRM access and testing](#crm-access-and-testing) · [Pages](#pages) · [Backend setup](docs/BACKEND.md) · [Brand guidelines](docs/brand/Huurbaken-Brand-Guidelines.pdf)

## Live review

| Destination      | Public URL                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| Website          | [https://huurbaken-pink.vercel.app](https://huurbaken-pink.vercel.app)                             |
| Enquiry CRM      | [https://huurbaken-pink.vercel.app/crm](https://huurbaken-pink.vercel.app/crm)                     |
| Request an offer | [https://huurbaken-pink.vercel.app/bod-aanvragen](https://huurbaken-pink.vercel.app/bod-aanvragen) |
| Contact          | [https://huurbaken-pink.vercel.app/contact](https://huurbaken-pink.vercel.app/contact)             |

The hosted website and public CRM are available without signing in. The CRM includes editable sample records and anonymous activity for real form submissions. Follow the [testing walkthrough](#review-the-workflow) to evaluate the full enquiry process. Local installation is optional for reviewing the hosted application.

## Features

- **Dutch and English:** translated website, forms and CRM, with a persistent language preference.
- **Property enquiries:** a four-step flow covering property details, rental information, contact details and a final review.
- **Contact form:** validated messages, required consent, submission feedback and an enquiry reference.
- **Enquiry CRM:** property/contact filters, search, status filters, pagination, detail views and follow-up notes.
- **Public review access:** no sign-in required in the public CRM mode; sample records are editable and actual submissions appear as anonymous, read-only activity.
- **Private staff mode:** approved team members can sign in to access full enquiries under database-level access policies.
- **Responsive design:** desktop, tablet and mobile layouts, native select controls, keyboard focus states and reduced-motion support.
- **Brand system:** self-hosted Lora headings and Manrope body/interface text, supplied SVG wordmarks, custom SVG/ICO favicons, distinct photography and subtle interaction/scroll animations.

Owner-perspective cards are explicitly labeled illustrative examples with fictional names; they are not verified customer reviews.

## Technology

| Layer               | Implementation                                     |
| ------------------- | -------------------------------------------------- |
| Interface           | React 19, TypeScript                               |
| Build tooling       | Vite 8                                             |
| Styling             | Tailwind CSS 4 and component stylesheets           |
| Database and access | Supabase Postgres, Row Level Security and Auth     |
| Form intake         | Supabase Edge Function with server-side validation |
| Formatting          | oxfmt                                              |

## Getting started

### Requirements

- Node.js **22.12 or later in the Node 22 release line**, matching the project's `.mise.toml` toolchain.
- npm and access to a configured Supabase project for form submissions and CRM data.

### Installation

```sh
git clone https://github.com/mubinakib5/Hurrbaken.git
cd Hurrbaken
npm ci
cp .env.example .env.local
```

Populate `.env.local` using the public configuration supplied by the project maintainer, or follow [backend setup](docs/BACKEND.md) to connect your own Supabase project.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
VITE_SUPABASE_INTAKE_KEY=YOUR_LEGACY_ANON_JWT
VITE_CRM_PUBLIC_DEMO=true
```

| Variable                        | Purpose                                                                                                                     |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | Supabase project API URL.                                                                                                   |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public browser-client key for CRM and authentication.                                                                       |
| `VITE_SUPABASE_INTAKE_KEY`      | Legacy public `anon` JWT used by the JWT-verified intake function.                                                          |
| `VITE_CRM_PUBLIC_DEMO`          | `true` enables the public review workspace; `false` enables staff sign-in. The variable name is retained for compatibility. |

All `VITE_` variables are included in the browser bundle. Use only publishable/anon keys here. Keep service-role keys and other secrets on the server. `.env.local` is ignored by Git.

Start the website:

```sh
npm run dev
```

Open **[http://localhost:8443](http://localhost:8443)**. Vite uses port `8443` by default, or the `PORT` environment variable when supplied. Restart the server after changing environment variables.

The public pages can render without backend configuration. Forms cannot save and the CRM cannot load records until the Supabase connection, migration and intake function are configured.

## CRM access and testing

### Open the CRM

For immediate testing, open the hosted CRM:

**[https://huurbaken-pink.vercel.app/crm](https://huurbaken-pink.vercel.app/crm)**

For local development, set `VITE_CRM_PUBLIC_DEMO=true` and open **[http://localhost:8443/crm](http://localhost:8443/crm)** after starting the application.

You can also select **CRM** in the website footer. For a hosted instance, append `/crm` to that website's URL. **No test account or password is required in public review mode.**

### Review the workflow

1. Open `/crm` and switch between **NL** and **EN** in the top-right language control.
2. Review the seeded **Alex Example**, **Robin Example** and **Sam Example** records. Use the property/contact filters, search and status filter.
3. Open a sample record, change its status, add a short note and select **Save changes**. Refresh to confirm persistence. These are shared sample records, so another reviewer may have already changed them.
4. Open `/bod-aanvragen`. Complete all four steps using synthetic details, such as `QA Reviewer` and `reviewer@example.com`. Try an invalid email or a missing required field before submitting a valid request with consent.
5. After a successful save, note the **HB-…** reference. Return to `/crm` and select **Refresh**. The matching reference appears as a **Private enquiry** with its source and timestamp.
6. Submit a message from `/contact` using synthetic details. Confirm its success message, reference and corresponding contact activity in the CRM.

Full submitted names, emails, messages and property addresses stay private. The public CRM deliberately shows **anonymous, read-only activity** for actual form submissions. Only the seeded sample records allow public status/note editing.

The project owner can inspect complete submissions in the Supabase Table Editor under `huurbaken_enquiries`, or configure [private staff access](docs/BACKEND.md#private-staff-access). This distinction allows reviewers to test the website without exposing visitor information.

Submissions are rate limited. If repeated testing returns a retry message, wait before trying again or use an isolated Supabase project. A failed submission preserves the form details; a success message appears only after the server confirms the save.

## Pages

Routes stay the same when switching language.

| Page                       | Route                    |
| -------------------------- | ------------------------ |
| Home                       | `/`                      |
| How it works               | `/hoe-het-werkt`         |
| Properties we buy          | `/vastgoed`              |
| About                      | `/over-ons`              |
| Frequently asked questions | `/veelgestelde-vragen`   |
| Request an offer           | `/bod-aanvragen`         |
| Contact                    | `/contact`               |
| Privacy                    | `/privacy`               |
| Legal information          | `/juridische-informatie` |
| Enquiry CRM                | `/crm`                   |

## Development commands

| Command                          | Purpose                                                  |
| -------------------------------- | -------------------------------------------------------- |
| `npm ci`                         | Install the exact dependencies from `package-lock.json`. |
| `npm run dev`                    | Start the development server.                            |
| `npm run typecheck`              | Run TypeScript checks without emitting files.            |
| `npm run build`                  | Create the production website in `dist/`.                |
| `npm run preview -- --port 4173` | Serve the production build locally on port `4173`.       |
| `npm run format -- --check`      | Check formatting.                                        |
| `npm run format`                 | Format project files.                                    |

Use npm for the documented workflow. The original Figma Make integration also includes a pnpm lockfile.

## Validation

Before pushing changes:

```sh
npm run typecheck
npm run build
```

The typography and imagery update was browser-checked across **10 routes × 2 languages × 5 viewport widths** (`320`, `390`, `768`, `1024` and `1440` px). Checks covered font loading, text wrapping, horizontal overflow, all 25 distinct photo placements, form validation/review, consent layout and CRM language switching. No browser runtime errors or failed local asset requests were observed in that check.

These were browser QA checks, not an installed automated test suite. This repository currently has no `npm test` command. Repeat the [CRM walkthrough](#review-the-workflow) against a configured backend to verify submission persistence and sample-record editing.

## Project structure

```text
src/
  App.tsx                    Public pages, routing, translations and enquiry forms
  CRM.tsx                    Enquiry-management workspace, loaded separately
  images.ts                  Distinct photo assignments and descriptive alt text
  components/                Brand illustrations and owner-perspective sections
  lib/                       Supabase configuration and enquiry API helpers
  index.css                  Global styles and self-hosted font definitions
  refinements.css            Responsive polish, interactions and section styling
  crm.css                    CRM layouts and controls
  useScrollReveal.ts         Scroll animation with reduced-motion support
public/
  fonts/                     Lora and Manrope font files and OFL licenses
  images/                    Local photography, artwork and photo source manifest
  logo*.svg                  Supplied wordmark variants
  favicon.*                  SVG, ICO and PNG favicon assets
supabase/
  functions/huurbaken-enquiry/ Server-side form intake
  migrations/                Database schema, access policies and sample CRM records
docs/
  BACKEND.md                 Supabase provisioning and private staff access
  brand/                     Updated brand guidelines PDF
  images/                    README homepage preview
vercel.json                  Vercel build settings and SPA routing
.figma/                      Original Figma Make integration
```

## Deployment

Production runs on **[Vercel](https://huurbaken-pink.vercel.app)**, connected to `mubinakib5/Hurrbaken`. The production branch is `main`; pushes to it build and deploy the latest commit. The project uses Node.js 22, `npm ci`, `npm run typecheck && npm run build` and the `dist/` output directory.

[`vercel.json`](vercel.json) includes the SPA rewrite needed for direct visits and refreshes on `/crm`, `/bod-aanvragen` and other application routes. The production frontend's public Supabase configuration is stored in Vercel environment variables; local environment files remain outside Git.

To reproduce the deployment on another static host:

1. Install dependencies with `npm ci`.
2. Set the four frontend environment variables in the hosting environment **before building**.
3. Run `npm run typecheck` and `npm run build`.
4. Publish `dist/` to a static host.
5. Configure an SPA fallback so application routes such as `/crm` and `/bod-aanvragen` serve `index.html` instead of returning `404`.
6. Confirm the Supabase migration and `huurbaken-enquiry` function are deployed, then repeat the submission/CRM walkthrough on the hosted URL.

For a local production check, run `npm run preview -- --port 4173` and open `http://localhost:4173/crm`. Building locally does not deploy Supabase or update the hosted website. Vercel builds the connected repository separately.

If cloud-sync software locks or renames the local `dist/` folder, build outside the synced folder:

```sh
npm run build -- --outDir /private/tmp/huurbaken-build
```

## Brand guidelines

The complete [five-page brand guide](docs/brand/Huurbaken-Brand-Guidelines.pdf) includes the wordmark, favicon, palette, typography, cover and closing page. The previews below are rendered directly from the approved PDF.

| Logo and favicon                                                                                              | Color palette                                                                                                        |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| [![Huurbaken wordmark, favicon and clear-space guidance](docs/brand/identity.webp)](docs/brand/identity.webp) | [![Evergreen, mint and soft-white palette with supporting colors](docs/brand/palette.webp)](docs/brand/palette.webp) |

### Typography: Lora + Manrope

[![Lora heading and Manrope body/interface specimens, weights, size scale and line-height guidance](docs/brand/typography.webp)](docs/brand/typography.webp)

<details>
<summary>View the cover and closing page</summary>

![Evergreen Huurbaken brand-guide cover](docs/brand/cover.webp)

![Mint Huurbaken closing page](docs/brand/closing.webp)

</details>

## Brand assets and acknowledgements

- **Typography:** Lora for headings; Manrope for body copy, navigation, buttons and forms. Both are self-hosted, with their Open Font License files in `public/fonts/`.
- **Palette:** deep evergreen `#062822`, fresh mint `#98F59D` and soft white `#FAFAF8`, with the supporting colors documented in the [brand guidelines](docs/brand/Huurbaken-Brand-Guidelines.pdf).
- **Identity:** the supplied wordmark appears in the navigation and footer. The favicon combines an evergreen rounded square, mint roof and white lowercase `h`.
- **Photography:** new photo source URLs are recorded in [`public/images/photo-sources.json`](public/images/photo-sources.json). Images illustrate the website and are not listings of properties offered for sale.
- **Design origin:** the frontend began in Figma Make and was refined in code for typography, responsiveness, forms and CRM integration.

No project-wide open-source license has been declared. Third-party fonts, photography and dependencies retain their respective licenses.
