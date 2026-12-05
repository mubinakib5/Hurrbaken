import { type FormEvent, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import { type Enquiry, type EnquiryStatus, type Locale, referenceFor } from "./lib/enquiries";

const copy = {
  en: {
    title: "Your enquiry desk.",
    intro: "A clear overview of the people ready to talk property.",
    all: "All enquiries",
    properties: "Property requests",
    messages: "Contact messages",
    fresh: "New enquiries",
    search: "Search name, email or subject",
    status: "All statuses",
    source: "All enquiry types",
    refresh: "Refresh",
    back: "Back to website",
    logout: "Sign out",
    noResults: "No enquiries to show.",
    empty: "New requests and messages will appear here as soon as someone submits a form.",
    loading: "Loading enquiries…",
    error: "We could not load your enquiries. Please try again.",
    name: "Client",
    type: "Enquiry",
    received: "Received",
    next: "Next",
    previous: "Previous",
    page: "Page",
    of: "of",
    details: "Enquiry details",
    notes: "Internal notes",
    save: "Save changes",
    saving: "Saving…",
    saved: "Changes saved.",
    saveError: "Your changes could not be saved. Please try again.",
    close: "Close details",
    email: "Email address",
    phone: "Phone number",
    message: "Message",
    subject: "Subject",
    reference: "Reference",
    language: "Language",
    property: "Property information",
    noNotes: "Add a follow-up, a question or a useful detail…",
    signIn: "Sign in to your CRM.",
    private: "Private access for the Huurbaken team.",
    sendLink: "Send sign-in link",
    sending: "Sending…",
    password: "Password",
    usePassword: "Use a password instead",
    useLink: "Use an email link instead",
    checkEmail: "Check your email for your secure sign-in link.",
    enterCode: "If your email also contains a code, enter it below.",
    code: "Email code",
    verify: "Verify code",
    loginError: "We could not sign you in. Check your details and try again.",
    accessDenied: "This account does not have CRM access. Sign out and use an approved team email.",
    config: "CRM setup is still being completed. Please try again shortly.",
    signInButton: "Sign in",
    contactLabel: "Contact message",
    propertyLabel: "Property request",
    noPhone: "Not provided",
    shown: "enquiries",
    retry: "Try again",
  },
  nl: {
    title: "Uw aanvragen, overzichtelijk.",
    intro: "Een helder overzicht van de mensen die over vastgoed willen praten.",
    all: "Alle aanvragen",
    properties: "Vastgoedaanvragen",
    messages: "Contactberichten",
    fresh: "Nieuwe aanvragen",
    search: "Zoek op naam, e-mail of onderwerp",
    status: "Alle statussen",
    source: "Alle typen aanvragen",
    refresh: "Vernieuwen",
    back: "Naar de website",
    logout: "Uitloggen",
    noResults: "Geen aanvragen gevonden.",
    empty: "Nieuwe aanvragen en berichten verschijnen hier zodra iemand een formulier verstuurt.",
    loading: "Aanvragen laden…",
    error: "De aanvragen konden niet worden geladen. Probeer het opnieuw.",
    name: "Klant",
    type: "Aanvraag",
    received: "Ontvangen",
    next: "Volgende",
    previous: "Vorige",
    page: "Pagina",
    of: "van",
    details: "Aanvraagdetails",
    notes: "Interne notities",
    save: "Wijzigingen opslaan",
    saving: "Opslaan…",
    saved: "Wijzigingen opgeslagen.",
    saveError: "Uw wijzigingen konden niet worden opgeslagen. Probeer het opnieuw.",
    close: "Details sluiten",
    email: "E-mailadres",
    phone: "Telefoonnummer",
    message: "Bericht",
    subject: "Onderwerp",
    reference: "Referentie",
    language: "Taal",
    property: "Vastgoedgegevens",
    noNotes: "Voeg een vervolgstap, vraag of nuttig detail toe…",
    signIn: "Log in op uw CRM.",
    private: "Besloten toegang voor het Huurbaken-team.",
    sendLink: "Inloglink versturen",
    sending: "Versturen…",
    password: "Wachtwoord",
    usePassword: "Inloggen met een wachtwoord",
    useLink: "Inloggen via een e-maillink",
    checkEmail: "Bekijk uw e-mail voor de beveiligde inloglink.",
    enterCode: "Staat er ook een code in de e-mail? Voer die hieronder in.",
    code: "E-mailcode",
    verify: "Code verifiëren",
    loginError: "Inloggen is niet gelukt. Controleer uw gegevens en probeer het opnieuw.",
    accessDenied:
      "Dit account heeft geen CRM-toegang. Log uit en gebruik een goedgekeurd e-mailadres.",
    config: "Het CRM wordt nog ingesteld. Probeer het later opnieuw.",
    signInButton: "Inloggen",
    contactLabel: "Contactbericht",
    propertyLabel: "Vastgoedaanvraag",
    noPhone: "Niet opgegeven",
    shown: "aanvragen",
    retry: "Opnieuw proberen",
  },
};
const statuses: EnquiryStatus[] = ["new", "contacted", "in_review", "completed", "archived"];
const statusLabels = {
  en: {
    new: "New",
    contacted: "Contacted",
    in_review: "In review",
    completed: "Completed",
    archived: "Archived",
  },
  nl: {
    new: "Nieuw",
    contacted: "Contact opgenomen",
    in_review: "In behandeling",
    completed: "Afgerond",
    archived: "Gearchiveerd",
  },
};
const propertyLabels = {
  en: {
    type: "Property type",
    address: "Street address",
    postcode: "Postcode",
    city: "City",
    size: "Size (m²)",
    units: "Residential units",
    rental_status: "Rental status",
    rented_units: "Rented units",
    monthly_rent: "Monthly rent",
    condition: "Condition",
    contact_preference: "Contact preference",
  },
  nl: {
    type: "Type vastgoed",
    address: "Straat en huisnummer",
    postcode: "Postcode",
    city: "Plaats",
    size: "Oppervlakte (m²)",
    units: "Wooneenheden",
    rental_status: "Verhuurstatus",
    rented_units: "Verhuurde eenheden",
    monthly_rent: "Maandelijkse huur",
    condition: "Staat",
    contact_preference: "Contactvoorkeur",
  },
};
const propertyValues: Record<Locale, Record<string, string>> = {
  en: {
    apartment: "Rented apartment",
    house: "Single-family home",
    building: "Multi-family building",
    portfolio: "Property portfolio",
    inherited: "Inherited property",
    fully: "Fully rented",
    partly: "Partly rented",
    vacant: "Not rented",
    maintained: "Well maintained",
    maintenance: "Maintenance needed",
    renovation: "Renovation needed",
    email: "Email",
    phone: "Phone",
  },
  nl: {
    apartment: "Verhuurd appartement",
    house: "Eengezinswoning",
    building: "Woongebouw",
    portfolio: "Vastgoedportefeuille",
    inherited: "Geërfd vastgoed",
    fully: "Volledig verhuurd",
    partly: "Deels verhuurd",
    vacant: "Niet verhuurd",
    maintained: "Goed onderhouden",
    maintenance: "Onderhoud nodig",
    renovation: "Renovatie nodig",
    email: "E-mail",
    phone: "Telefoon",
  },
};
const Chevron = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m9 5 7 7-7 7" />
  </svg>
);

function CRMLanguageSwitch({ lang, setLang }: { lang: Locale; setLang: (lang: Locale) => void }) {
  return (
    <div className="crmLanguage" role="group" aria-label={lang === "nl" ? "Taal" : "Language"}>
      <button
        type="button"
        aria-label="Nederlands"
        aria-pressed={lang === "nl"}
        onClick={() => setLang("nl")}
      >
        NL
      </button>
      <span aria-hidden="true">/</span>
      <button
        type="button"
        aria-label="English"
        aria-pressed={lang === "en"}
        onClick={() => setLang("en")}
      >
        EN
      </button>
    </div>
  );
}
export default function CRM({
  lang,
  setLang,
  goHome,
}: {
  lang: Locale;
  setLang: (lang: Locale) => void;
  goHome: () => void;
}) {
  const t = copy[lang];
  const publicDemo = import.meta.env.VITE_CRM_PUBLIC_DEMO === "true";
  const enquiriesTable = publicDemo ? "huurbaken_public_crm" : "huurbaken_enquiries";
  const publicNotice =
    lang === "nl" ? "Openbare weergave · voorbeeldrecords" : "Public view · sample records";
  const [session, setSession] = useState<Session | null>(null),
    [authLoading, setAuthLoading] = useState(!publicDemo);
  const [allowed, setAllowed] = useState<boolean | null>(publicDemo ? true : null);
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [code, setCode] = useState("");
  const [passwordMode, setPasswordMode] = useState(false),
    [linkSent, setLinkSent] = useState(false),
    [authBusy, setAuthBusy] = useState(false),
    [authError, setAuthError] = useState(false);
  const [rows, setRows] = useState<Enquiry[]>([]),
    [total, setTotal] = useState(0),
    [loading, setLoading] = useState(false),
    [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState(""),
    [debouncedSearch, setDebouncedSearch] = useState(""),
    [status, setStatus] = useState(""),
    [source, setSource] = useState(""),
    [page, setPage] = useState(0),
    [refresh, setRefresh] = useState(0);
  const [counts, setCounts] = useState([0, 0, 0, 0]);
  const [selected, setSelected] = useState<Enquiry | null>(null),
    [editStatus, setEditStatus] = useState<EnquiryStatus>("new"),
    [notes, setNotes] = useState(""),
    [saving, setSaving] = useState(false),
    [saveState, setSaveState] = useState<"idle" | "saved" | "error">("idle");
  const dialog = useRef<HTMLDialogElement>(null);
  const pageSize = 20;

  useEffect(() => {
    if (publicDemo) return;
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    let active = true;
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (active) {
          setSession(error ? null : data.session);
          setAuthLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setAuthError(true);
          setAuthLoading(false);
        }
      });
    const { data } = supabase.auth.onAuthStateChange((_event, value) => {
      setSession(value);
      setAuthLoading(false);
      if (!value) {
        setAllowed(null);
        setRows([]);
        setCounts([0, 0, 0, 0]);
        setSelected(null);
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
    if (publicDemo || !supabase || !session) return;
    setAllowed(null);
    let active = true;
    void supabase
      .from("huurbaken_crm_members")
      .select("email")
      .eq("email", session.user.email?.toLowerCase() || "")
      .maybeSingle()
      .then(({ data, error }) => {
        if (active) setAllowed(!error && Boolean(data));
      });
    return () => {
      active = false;
    };
  }, [session?.user.id]);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    if (!supabase || (!publicDemo && !session) || !allowed) return;
    let active = true;
    setLoading(true);
    setLoadError(false);
    let query = supabase
      .from(enquiriesTable)
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(page * pageSize, page * pageSize + pageSize - 1);
    if (status) query = query.eq("status", status);
    if (source) query = query.eq("source", source);
    const term = debouncedSearch
      .replace(/[(),%\\"]/g, "")
      .trim()
      .slice(0, 100);
    if (term)
      query = query.or(`name.ilike.%${term}%,email.ilike.%${term}%,subject.ilike.%${term}%`);
    void query.then(({ data, error, count }) => {
      if (!active) return;
      setLoading(false);
      setLoadError(Boolean(error));
      if (!error) {
        setRows((data || []) as Enquiry[]);
        setTotal(count || 0);
      }
    });
    return () => {
      active = false;
    };
  }, [allowed, session?.user.id, status, source, debouncedSearch, page, refresh]);
  useEffect(() => {
    if (!supabase || (!publicDemo && !session) || !allowed) return;
    let active = true;
    const table = () => supabase!.from(enquiriesTable).select("id", { count: "exact", head: true });
    void Promise.all([
      table(),
      table().eq("status", "new"),
      table().eq("source", "property"),
      table().eq("source", "contact"),
    ]).then((results) => {
      if (active && results.every((result) => !result.error))
        setCounts(results.map((result) => result.count || 0));
    });
    return () => {
      active = false;
    };
  }, [allowed, session?.user.id, refresh]);
  useEffect(() => {
    if (selected) {
      setEditStatus(selected.status);
      setNotes(selected.notes);
      setSaveState("idle");
      if (!dialog.current?.open) dialog.current?.showModal();
    } else dialog.current?.close();
  }, [selected]);

  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase || authBusy) return;
    setAuthBusy(true);
    setAuthError(false);
    try {
      const result = passwordMode
        ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
        : await supabase.auth.signInWithOtp({
            email: email.trim(),
            options: { shouldCreateUser: true, emailRedirectTo: `${location.origin}/crm` },
          });
      if (result.error) throw result.error;
      if (!passwordMode) setLinkSent(true);
    } catch {
      setAuthError(true);
    } finally {
      setAuthBusy(false);
    }
  };
  const verify = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase || authBusy) return;
    setAuthBusy(true);
    setAuthError(false);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: code.trim(),
        type: "email",
      });
      if (error) throw error;
    } catch {
      setAuthError(true);
    } finally {
      setAuthBusy(false);
    }
  };
  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setAllowed(null);
    setRows([]);
    setSelected(null);
  };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase || !selected || saving || (publicDemo && !selected.is_demo)) return;
    setSaving(true);
    setSaveState("idle");
    try {
      const { data, error } = await supabase
        .from(enquiriesTable)
        .update({ status: editStatus, notes })
        .eq("id", selected.id)
        .select("id")
        .single();
      if (error || !data) throw error;
      setRows((previous) =>
        previous.map((row) =>
          row.id === selected.id ? { ...row, status: editStatus, notes } : row,
        ),
      );
      setSaveState("saved");
      setRefresh((value) => value + 1);
    } catch {
      setSaveState("error");
    } finally {
      setSaving(false);
    }
  };
  const date = (value: string) =>
    new Intl.DateTimeFormat(lang === "nl" ? "nl-NL" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));

  if (authLoading)
    return (
      <main id="main-content" tabIndex={-1} className="crmAuth">
        <p role="status">{t.loading}</p>
      </main>
    );
  if (!supabase || (!publicDemo && !session) || allowed === false)
    return (
      <main id="main-content" tabIndex={-1} className="crmAuth">
        <div className="crmAuthLanguage">
          <CRMLanguageSwitch lang={lang} setLang={setLang} />
        </div>
        <button className="crmBack" onClick={goHome}>
          ← {t.back}
        </button>
        <div className="crmLogin">
          <img className="brandLogo" src="/logo.svg" alt="Huurbaken" />
          <span className="crmEyebrow">{publicDemo ? "PUBLIC CRM" : "PRIVATE CRM"}</span>
          <h1>{t.signIn}</h1>
          <p>{t.private}</p>
          {!supabase ? (
            <p role="status" className="formError">
              {t.config}
            </p>
          ) : allowed === false ? (
            <>
              <p role="alert" className="formError">
                {t.accessDenied}
              </p>
              <button className="btn" onClick={() => void signOut()}>
                {t.logout}
              </button>
            </>
          ) : (
            <>
              <form onSubmit={signIn} aria-busy={authBusy}>
                <label>
                  {t.email}
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </label>
                {passwordMode && (
                  <label>
                    {t.password}
                    <input
                      type="password"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                  </label>
                )}
                <button className="btn" disabled={authBusy} type="submit">
                  {authBusy ? t.sending : passwordMode ? t.signInButton : t.sendLink}
                  <Chevron />
                </button>
              </form>
              <button
                className="crmTextButton"
                type="button"
                onClick={() => {
                  setPasswordMode(!passwordMode);
                  setLinkSent(false);
                  setAuthError(false);
                }}
              >
                {passwordMode ? t.useLink : t.usePassword}
              </button>
              {linkSent && (
                <div className="crmEmailNotice" role="status">
                  <strong>{t.checkEmail}</strong>
                  <p>{t.enterCode}</p>
                  <form onSubmit={verify}>
                    <label>
                      {t.code}
                      <input
                        name="token"
                        autoComplete="one-time-code"
                        inputMode="numeric"
                        minLength={6}
                        maxLength={10}
                        required
                        value={code}
                        onChange={(event) => setCode(event.target.value)}
                      />
                    </label>
                    <button type="submit" className="btn outline" disabled={authBusy}>
                      {t.verify}
                    </button>
                  </form>
                </div>
              )}
              {authError && (
                <p className="formError" role="alert">
                  {t.loginError}
                </p>
              )}
            </>
          )}
        </div>
      </main>
    );
  if (allowed === null)
    return (
      <main id="main-content" tabIndex={-1} className="crmAuth">
        <p role="status">{t.loading}</p>
      </main>
    );
  return (
    <main id="main-content" tabIndex={-1} className="crmShell">
      <aside className="crmSidebar">
        <button className="logo" onClick={goHome}>
          <img src="/logo-inverse.svg" alt="Huurbaken" className="brandLogo" />
        </button>
        <div className="crmWorkspace">
          <img src="/favicon.svg" alt="" />
          <div>
            <strong>Huurbaken</strong>
            <span>CLIENT RELATIONSHIPS</span>
          </div>
        </div>
        <nav aria-label="CRM">
          <button
            className={!source ? "selected" : ""}
            onClick={() => {
              setSource("");
              setPage(0);
            }}
          >
            <span>◫</span>
            {t.all}
          </button>
          <button
            className={source === "property" ? "selected" : ""}
            onClick={() => {
              setSource("property");
              setPage(0);
            }}
          >
            <span>⌂</span>
            {t.properties}
          </button>
          <button
            className={source === "contact" ? "selected" : ""}
            onClick={() => {
              setSource("contact");
              setPage(0);
            }}
          >
            <span>✉</span>
            {t.messages}
          </button>
        </nav>
        <div className="crmAccount">
          <small>{publicDemo ? publicNotice : session?.user.email}</small>
          {!publicDemo && <button onClick={() => void signOut()}>{t.logout} ↗</button>}
          <button onClick={goHome}>{t.back} ↗</button>
        </div>
      </aside>
      <div className="crmContent">
        <div className="crmTopbar">
          <span>HUURBAKEN / CRM</span>
          <div className="crmTopbarActions">
            <span className="crmPrivate">
              <i /> {publicDemo ? publicNotice : t.private}
            </span>
            <CRMLanguageSwitch lang={lang} setLang={setLang} />
          </div>
        </div>
        <div className="crmHeading">
          <div>
            <span className="crmEyebrow">{t.all}</span>
            <h1>{t.title}</h1>
            <p>{t.intro}</p>
          </div>
          <button
            className="btn outline"
            onClick={() => setRefresh((value) => value + 1)}
            disabled={loading}
          >
            <span aria-hidden="true">↻</span>
            {t.refresh}
          </button>
        </div>
        <div className="crmPublicNotice" role="note">
          {publicDemo &&
            (lang === "nl"
              ? "Deze openbare weergave toont bewerkbare voorbeeldrecords en anonieme aanvraagactiviteit. Persoonlijke gegevens blijven privé."
              : "This public view includes editable sample records and anonymous enquiry activity. Personal details stay private.")}
        </div>
        <div className="crmStats">
          {[t.all, t.fresh, t.properties, t.messages].map((label, index) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{counts[index]}</strong>
              <small aria-hidden="true">{index === 1 ? "●" : ""}</small>
            </div>
          ))}
        </div>
        <section className="crmInbox" aria-label={t.all}>
          <div className="crmFilters">
            <label className="crmSearch">
              <span className="visuallyHidden">{t.search}</span>
              <input
                type="search"
                placeholder={t.search}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label>
              <span className="visuallyHidden">{t.status}</span>
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(0);
                }}
              >
                <option value="">{t.status}</option>
                {statuses.map((value) => (
                  <option key={value} value={value}>
                    {statusLabels[lang][value]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {loading ? (
            <div className="crmEmpty" role="status">
              {t.loading}
            </div>
          ) : loadError ? (
            <div className="crmEmpty" role="alert">
              <p>{t.error}</p>
              <button className="btn outline" onClick={() => setRefresh((value) => value + 1)}>
                {t.retry}
              </button>
            </div>
          ) : rows.length === 0 ? (
            <div className="crmEmpty">
              <img src="/favicon.svg" alt="" />
              <h2>{t.noResults}</h2>
              <p>{t.empty}</p>
            </div>
          ) : (
            <div className="crmTableWrap">
              <table>
                <thead>
                  <tr>
                    <th>{t.name}</th>
                    <th>{t.type}</th>
                    <th>Status</th>
                    <th>{t.received}</th>
                    <th>
                      <span className="visuallyHidden">{t.details}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <button className="crmClient" onClick={() => setSelected(row)}>
                          <strong>
                            {publicDemo && !row.is_demo
                              ? lang === "nl"
                                ? "Privéaanvraag"
                                : "Private enquiry"
                              : row.name}
                          </strong>
                          <span>
                            {publicDemo && !row.is_demo
                              ? lang === "nl"
                                ? "Persoonlijke details privé opgeslagen"
                                : "Personal details saved privately"
                              : row.email}
                          </span>
                        </button>
                      </td>
                      <td>
                        <span className="crmSource">
                          {row.source === "property" ? t.propertyLabel : t.contactLabel}
                        </span>
                        <small className="crmReference">{referenceFor(row.id)}</small>
                      </td>
                      <td>
                        <span className={`crmStatus status-${row.status}`}>
                          {statusLabels[lang][row.status]}
                        </span>
                      </td>
                      <td>
                        <time dateTime={row.created_at}>{date(row.created_at)}</time>
                      </td>
                      <td>
                        <button
                          className="crmOpen"
                          onClick={() => setSelected(row)}
                          aria-label={`${t.details}: ${row.name}`}
                        >
                          <Chevron />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="crmPagination">
            <span>
              {total} {t.shown}
            </span>
            <div>
              <button
                disabled={page === 0 || loading}
                onClick={() => setPage((value) => value - 1)}
              >
                {t.previous}
              </button>
              <span>
                {t.page} {page + 1} {t.of} {Math.max(1, Math.ceil(total / pageSize))}
              </span>
              <button
                disabled={(page + 1) * pageSize >= total || loading}
                onClick={() => setPage((value) => value + 1)}
              >
                {t.next}
              </button>
            </div>
          </div>
        </section>
      </div>
      <dialog
        ref={dialog}
        className="crmDialog"
        onClose={() => setSelected(null)}
        onCancel={(event) => {
          if (saving) event.preventDefault();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget && !saving) setSelected(null);
        }}
        aria-labelledby="crm-detail-title"
      >
        {selected && (
          <div className="crmDetail">
            <div className="crmDetailTop">
              <span>{referenceFor(selected.id)}</span>
              <div className="crmDetailActions">
                <CRMLanguageSwitch lang={lang} setLang={setLang} />
                <button disabled={saving} onClick={() => setSelected(null)} aria-label={t.close}>
                  ×
                </button>
              </div>
            </div>
            <span className="crmEyebrow">
              {selected.source === "property" ? t.propertyLabel : t.contactLabel}
            </span>
            <h2 id="crm-detail-title">
              {publicDemo && !selected.is_demo
                ? lang === "nl"
                  ? "Privéaanvraag"
                  : "Private enquiry"
                : selected.name}
            </h2>
            <p className="crmDetailDate">{date(selected.created_at)}</p>
            <div className="crmDetailArtwork" aria-hidden="true">
              <img src="/images/portfolio-buildings.svg" alt="" />
            </div>
            {(!publicDemo || selected.is_demo) && (
              <dl className="crmDetails">
                <div>
                  <dt>{t.email}</dt>
                  <dd>
                    <a href={`mailto:${selected.email}`}>{selected.email}</a>
                  </dd>
                </div>
                <div>
                  <dt>{t.phone}</dt>
                  <dd>
                    {selected.phone ? (
                      <a href={`tel:${selected.phone.replace(/[^+\d]/g, "")}`}>{selected.phone}</a>
                    ) : (
                      t.noPhone
                    )}
                  </dd>
                </div>
                <div>
                  <dt>{t.language}</dt>
                  <dd>{selected.locale === "nl" ? "Nederlands" : "English"}</dd>
                </div>
                {selected.subject && (
                  <div>
                    <dt>{t.subject}</dt>
                    <dd>{selected.subject}</dd>
                  </div>
                )}
              </dl>
            )}
            {selected.message && (
              <section className="crmMessage">
                <h3>{t.message}</h3>
                <p>{selected.message}</p>
              </section>
            )}
            {selected.property_data && (
              <section>
                <h3>{t.property}</h3>
                <dl className="crmDetails">
                  {Object.entries(selected.property_data).map(([key, value]) => (
                    <div key={key}>
                      <dt>{propertyLabels[lang][key as keyof typeof propertyLabels.en] || key}</dt>
                      <dd>
                        {value === null
                          ? "—"
                          : typeof value === "string"
                            ? propertyValues[lang][value] || value
                            : String(value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {publicDemo && !selected.is_demo ? (
              <p className="crmPublicNotice">
                {lang === "nl"
                  ? "Deze aanvraag is privé opgeslagen. De openbare weergave bevat geen persoonlijke details en is alleen-lezen."
                  : "This enquiry is stored privately. Its public activity entry contains no personal details and is read-only."}
              </p>
            ) : (
              <form onSubmit={save} className="crmEdit">
                <label>
                  Status
                  <select
                    value={editStatus}
                    onChange={(event) => setEditStatus(event.target.value as EnquiryStatus)}
                  >
                    {statuses.map((value) => (
                      <option key={value} value={value}>
                        {statusLabels[lang][value]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t.notes}
                  <textarea
                    maxLength={10000}
                    placeholder={t.noNotes}
                    value={notes}
                    onChange={(event) => {
                      setNotes(event.target.value);
                      setSaveState("idle");
                    }}
                  />
                </label>
                {saveState !== "idle" && (
                  <p
                    role={saveState === "error" ? "alert" : "status"}
                    className={saveState === "error" ? "formError" : "crmSaved"}
                  >
                    {saveState === "error" ? t.saveError : t.saved}
                  </p>
                )}
                <button type="submit" className="btn" disabled={saving}>
                  {saving ? t.saving : t.save}
                  <Chevron />
                </button>
              </form>
            )}
          </div>
        )}
      </dialog>
    </main>
  );
}
