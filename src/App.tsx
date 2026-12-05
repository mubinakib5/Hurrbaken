import {
  type FormEvent,
  type ReactNode,
  lazy,
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
const CRM = lazy(() => import("./CRM"));
import { submitEnquiry, submissionMessage, referenceFor } from "./lib/enquiries";
import { useScrollReveal } from "./useScrollReveal";
import { FeatureArt, featureKinds } from "./components/BrandIllustrations";
import { OwnerTrust } from "./components/OwnerTrust";
import { OwnerSituations } from "./components/OwnerSituations";
import { PropertyCarousel } from "./components/PropertyCarousel";
import { images, propertyCardImages, categoryImages, processImages } from "./images";

type Lang = "nl" | "en";
type Page =
  | "home"
  | "how"
  | "properties"
  | "about"
  | "faq"
  | "offer"
  | "contact"
  | "privacy"
  | "legal"
  | "crm";
const routes: Record<Page, string> = {
  home: "/",
  how: "/hoe-het-werkt",
  properties: "/vastgoed",
  about: "/over-ons",
  faq: "/veelgestelde-vragen",
  offer: "/bod-aanvragen",
  contact: "/contact",
  privacy: "/privacy",
  legal: "/juridische-informatie",
  crm: "/crm",
};
const pageFromPath = () =>
  (Object.entries(routes).find(
    ([, v]) => v === (location.pathname.replace(/\/+$/, "") || "/"),
  )?.[0] as Page) || "home";

type Pair = [string, string];
type C = {
  nav: string[];
  hero: string[];
  trust: string[];
  form: string[];
  value: [string, string, string[]];
  properties: [string, string, string, Pair[]];
  process: [string, string, Pair[], string];
  why: [string, string, Pair[]];
  tenants: string[];
  situations: [string, string, string[]];
  about: string[];
  faq: [string, string, string, string, Pair[]];
  final: string[];
  footer: string[];
};
type Draft = Record<string, string>;
type Option = { value: string; label: string };
const propertyIds = ["apartment", "house", "building", "portfolio", "inherited"];
const rentalIds = ["fully", "partly", "vacant"];
const conditionIds = ["maintained", "maintenance", "renovation"];
const readStored = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const writeStored = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* The form still works when browser storage is unavailable. */
  }
};
const removeStored = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    /* Storage may be unavailable. */
  }
};
const readDraft = (key: string): Draft => {
  try {
    const value: unknown = JSON.parse(readStored(key) || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v === "string"));
  } catch {
    return {};
  }
};
const propertyOptions = (c: C): Option[] =>
  c.properties[3].map(([label], i) => ({ value: propertyIds[i], label }));
const rentalOptions = (c: C): Option[] =>
  c.form.slice(5).map((label, i) => ({ value: rentalIds[i], label }));
// Recover selections saved by the original prototype as translated labels.
const normalizeDraft = (draft: Draft): Draft => {
  const result = { ...draft };
  for (const [name, ids, labels] of [
    [
      "type",
      propertyIds,
      Object.values(content).map((c) => c.properties[3].map(([label]) => label)),
    ],
    ["status", rentalIds, Object.values(content).map((c) => c.form.slice(5))],
    [
      "condition",
      conditionIds,
      [
        ["Goed onderhouden", "Onderhoud nodig", "Renovatie nodig"],
        ["Well maintained", "Maintenance needed", "Renovation needed"],
      ],
    ],
    [
      "preference",
      ["email", "phone"],
      [
        ["Email", "Telefoon"],
        ["Email", "Phone"],
      ],
    ],
  ] as [string, string[], string[][]][]) {
    if (result[name] && !ids.includes(result[name])) {
      const index = labels.map((values) => values.indexOf(result[name])).find((i) => i >= 0);
      result[name] = index === undefined ? "" : ids[index];
    }
  }
  return result;
};

const content: Record<Lang, C> = {
  nl: {
    nav: ["Hoe het werkt", "Vastgoed dat we kopen", "Over ons", "Vragen", "Vraag een bod aan"],
    hero: [
      "Directe koper van verhuurd vastgoed",
      "Verkoop uw verhuurde woning.",
      "Op uw voorwaarden.",
      "Wij kopen verhuurde woningen en woongebouwen rechtstreeks van eigenaren. U hoeft niet te wachten tot uw huurders vertrekken.",
      "Vraag een bod aan",
      "Bekijk hoe het werkt",
    ],
    trust: ["Directe vastgoedkoper", "Vrijblijvend", "Huurders kunnen blijven"],
    form: [
      "Type vastgoed",
      "Postcode",
      "Verhuurstatus",
      "Begin uw aanvraag",
      "Maak een keuze",
      "Volledig verhuurd",
      "Deels verhuurd",
      "Niet verhuurd",
    ],
    value: [
      "Een eenvoudigere manier om verhuurd vastgoed te verkopen.",
      "Verhuurd vastgoed bezitten brengt verantwoordelijkheden met zich mee. De verkoop hoeft daar geen extra last aan toe te voegen. Huurbaken biedt een directe route, zonder dat het pand leeg hoeft te zijn.",
      [
        "Verkoop met huurders in het pand",
        "Doe rechtstreeks zaken met de koper",
        "Ontvang een voorstel op maat",
        "Bepaal zelf of u verdergaat",
      ],
    ],
    properties: [
      "Onze focus",
      "Verschillend vastgoed. Eén helder proces.",
      "Van één verhuurd appartement tot een complete portefeuille: we bekijken elke situatie op zijn eigen merites.",
      [
        [
          "Verhuurde appartementen",
          "Een afzonderlijk appartement, met de bestaande huurovereenkomst als uitgangspunt.",
        ],
        [
          "Eengezinswoningen",
          "Verhuurde rijwoningen, twee-onder-een-kapwoningen en vrijstaande woningen.",
        ],
        ["Woongebouwen", "Kleinschalige en grotere gebouwen met meerdere wooneenheden."],
        [
          "Vastgoedportefeuilles",
          "Meerdere verhuurde objecten in één overzichtelijke beoordeling.",
        ],
        ["Geërfd vastgoed", "Een rustig vertrekpunt wanneer u een verhuurde woning heeft geërfd."],
      ],
    ],
    process: [
      "Hoe het werkt",
      "Van vastgoedgegevens naar een duidelijke keuze.",
      [
        [
          "Vertel ons over uw vastgoed.",
          "Deel basisinformatie over het object, de locatie en de actuele verhuursituatie.",
        ],
        [
          "Ontvang een beoordeling.",
          "We bekijken uw informatie en nemen contact op om het vastgoed en een mogelijk voorstel te bespreken.",
        ],
        [
          "Kies wat bij u past.",
          "Bekijk de voorgestelde voorwaarden en bepaal zelf of u verder wilt gaan.",
        ],
      ],
      "Start uw vastgoedbeoordeling",
    ],
    why: [
      "Een realistische benadering",
      "Gebouwd rond de realiteit van vastgoedbezit.",
      [
        [
          "Bestaande huurcontracten",
          "We nemen de actuele verhuursituatie mee als onderdeel van de beoordeling.",
        ],
        ["Direct contact", "U spreekt met een partij die zelf geïnteresseerd is in de aankoop."],
        [
          "Vertrouwelijk gesprek",
          "Uw eerste aanvraag is een discreet en vrijblijvend vertrekpunt.",
        ],
        [
          "Geen standaardmodel",
          "Ieder object en iedere eigendomssituatie vraagt om een eigen blik.",
        ],
      ],
    ],
    tenants: [
      "Verkoop in verhuurde staat",
      "Uw huurders hoeven niet te vertrekken.",
      "Huurbaken richt zich op verhuurd residentieel vastgoed. Bij een mogelijke aankoop houden we rekening met de bestaande huurrelatie. Leegstand is dus geen voorwaarde om het gesprek te beginnen.",
      "Meer over verhuurd verkopen",
    ],
    situations: [
      "Uw situatie",
      "Wat uw reden om te verkopen ook is.",
      [
        "Minder vastgoedbeheer",
        "Een geërfde woning verkopen",
        "Uw portefeuille herverdelen",
        "Vooruitkijken naar pensioen",
        "Een individuele belegging afronden",
      ],
    ],
    about: [
      "Over Huurbaken",
      "Een directe koper. Een persoonlijkere aanpak.",
      "Huurbaken richt zich op de directe aankoop van verhuurd residentieel vastgoed. We geven eigenaren een duidelijk en toegankelijk vertrekpunt, met aandacht voor het object én de situatie eromheen.",
      "Maak kennis met Huurbaken",
    ],
    faq: [
      "Veelgestelde vragen",
      "Vragen voordat u verkoopt?",
      "Misschien wilt u eerst weten wat een verkoop betekent voor uw huurders of welke informatie nodig is. Hier vindt u heldere antwoorden.",
      "Stel uw vraag",
      [
        [
          "Kan ik mijn vastgoed verkopen terwijl het verhuurd is?",
          "Ja. Huurbaken richt zich juist op verhuurd residentieel vastgoed. De bestaande huursituatie nemen we mee in de beoordeling.",
        ],
        [
          "Welke soorten vastgoed kopen jullie?",
          "We kijken naar verhuurde appartementen, eengezinswoningen, woongebouwen, portefeuilles en geërfd residentieel vastgoed in Duitsland.",
        ],
        [
          "Moet ik de huurovereenkomst beëindigen?",
          "Nee, dat is geen voorwaarde om een aanvraag te doen. We bespreken de bestaande huurovereenkomst als onderdeel van het proces.",
        ],
        [
          "Hoe wordt mijn vastgoed beoordeeld?",
          "We kijken onder meer naar locatie, type, omvang, staat, verhuursituatie en de informatie die u met ons deelt.",
        ],
        [
          "Is een aanvraag bindend?",
          "Nee. Een aanvraag is een vrijblijvend vertrekpunt. U beslist zelf of u verder wilt gaan.",
        ],
        [
          "Welke informatie moet ik aanleveren?",
          "Om te beginnen zijn het type vastgoed, de locatie en verhuursituatie voldoende.",
        ],
        [
          "Hoe lang duurt het proces?",
          "Dat hangt af van het vastgoed en de beschikbare informatie. We spreken samen de vervolgstappen af.",
        ],
        [
          "Wat gebeurt er na mijn aanvraag?",
          "We bekijken uw gegevens en nemen contact op om de situatie en een mogelijke volgende stap te bespreken.",
        ],
      ],
    ],
    final: [
      "Een goed vertrekpunt",
      "Laten we over vastgoed praten.",
      "Vertel ons iets over uw vastgoed. Wij pakken het vanaf daar op.",
      "Vraag een bod aan",
      "Neem contact op",
    ],
    footer: [
      "Directe aankoop van verhuurde woningen, woongebouwen en vastgoedportefeuilles in Duitsland.",
      "Navigatie",
      "Onze focus",
      "Alle rechten voorbehouden.",
      "Privacybeleid",
      "Juridische informatie",
    ],
  },
  en: {
    nav: ["How it works", "Properties we buy", "About us", "FAQ", "Request an offer"],
    hero: [
      "Direct buyer of rented residential property",
      "Sell your rented property.",
      "On your terms.",
      "We buy rented homes and residential buildings directly from their owners. No need to wait for your tenants to move out.",
      "Request an offer",
      "See how it works",
    ],
    trust: ["Direct property buyer", "No obligation", "Tenants can remain"],
    form: [
      "Property type",
      "Property postcode",
      "Rental status",
      "Get started",
      "Choose an option",
      "Fully rented",
      "Partly rented",
      "Not rented",
    ],
    value: [
      "A simpler way to sell rented property.",
      "Owning a rented property comes with responsibilities. Selling it shouldn't add more. Huurbaken offers a direct route without requiring the property to be vacant.",
      [
        "Sell with tenants in place",
        "Deal directly with the buyer",
        "Receive an offer for your property",
        "Choose whether to proceed",
      ],
    ],
    properties: [
      "Our focus",
      "Different properties. One straightforward process.",
      "From one rented apartment to a complete portfolio, we consider every situation on its own merits.",
      [
        [
          "Rented apartments",
          "An individual apartment, considered together with its existing rental agreement.",
        ],
        ["Single-family homes", "Rented terraced, semi-detached and detached residential homes."],
        [
          "Multi-family buildings",
          "Small and larger buildings containing multiple residential units.",
        ],
        [
          "Property portfolios",
          "Multiple rented properties considered through one coherent assessment.",
        ],
        ["Inherited properties", "A calm starting point when you have inherited a rented home."],
      ],
    ],
    process: [
      "How it works",
      "From property details to a clear decision.",
      [
        [
          "Tell us about your property.",
          "Share basic information about the property, its location and its current rental situation.",
        ],
        [
          "Receive an assessment.",
          "We review the information and contact you to discuss the property and a potential offer.",
        ],
        [
          "Decide what works for you.",
          "Review the proposed terms and decide whether you want to move forward.",
        ],
      ],
      "Start your property assessment",
    ],
    why: [
      "A realistic approach",
      "Built around the realities of property ownership.",
      [
        [
          "Existing rental agreements",
          "We consider the current rental situation as part of the assessment.",
        ],
        [
          "Direct communication",
          "You speak with a party that is itself interested in the purchase.",
        ],
        [
          "Confidential discussions",
          "Your first request is a discreet and no-obligation starting point.",
        ],
        [
          "No standard template",
          "Every property and ownership situation deserves its own perspective.",
        ],
      ],
    ],
    tenants: [
      "Sell with tenants in place",
      "Your tenants don't have to move out.",
      "Huurbaken focuses on rented residential properties. We consider the existing tenancy when assessing a potential purchase, so vacancy is not a prerequisite for starting the conversation.",
      "Learn about selling rented property",
    ],
    situations: [
      "Your situation",
      "Whatever your reason for selling.",
      [
        "Reducing property management",
        "Selling an inherited property",
        "Rebalancing an investment portfolio",
        "Planning for retirement",
        "Moving on from one rental investment",
      ],
    ],
    about: [
      "About Huurbaken",
      "A direct buyer. A more personal approach.",
      "Huurbaken focuses on purchasing rented residential properties directly. We give owners a clear and approachable starting point, with attention for the property and the situation around it.",
      "Get to know Huurbaken",
    ],
    faq: [
      "Frequently asked questions",
      "Questions before you sell?",
      "You may first want to understand what a sale means for your tenants or which information is needed. Find clear answers here.",
      "Ask your question",
      [
        [
          "Can I sell my property while it is rented?",
          "Yes. Huurbaken specifically focuses on rented residential property. We consider the existing tenancy in our assessment.",
        ],
        [
          "What types of properties do you buy?",
          "We consider rented apartments, single-family homes, residential buildings, portfolios and inherited residential property in Germany.",
        ],
        [
          "Do I need to terminate the rental agreement?",
          "No. That is not a condition for making a request. We discuss the existing agreement as part of the process.",
        ],
        [
          "How is my property assessed?",
          "We consider location, property type, size, condition, rental status and the information you provide.",
        ],
        [
          "Is requesting an offer binding?",
          "No. A request is a no-obligation starting point. You decide whether to move forward.",
        ],
        [
          "What information do I need to provide?",
          "Property type, location and rental status are enough to start.",
        ],
        [
          "How long does the process take?",
          "This depends on the property and available information. We agree the next steps together.",
        ],
        [
          "What happens after I submit my details?",
          "We review your information and contact you to discuss the situation and a possible next step.",
        ],
      ],
    ],
    final: [
      "A clear starting point",
      "Let's talk property.",
      "Tell us a little about your property. We'll take it from there.",
      "Request an offer",
      "Contact us",
    ],
    footer: [
      "Direct acquisition of rented homes, residential buildings and property portfolios in Germany.",
      "Navigate",
      "Our focus",
      "All rights reserved.",
      "Privacy policy",
      "Legal notice",
    ],
  },
};
const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h14M14 7l5 5-5 5" />
  </svg>
);
const Check = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m5 12 4 4L19 7" />
  </svg>
);
const Logo = ({ go, inverse = false }: { go: () => void; inverse?: boolean }) => (
  <button className="logo" onClick={go} aria-label="Huurbaken - home">
    <img className="brandLogo" src={inverse ? "/logo-inverse.svg" : "/logo.svg"} alt="Huurbaken" />
  </button>
);
const Btn = ({
  children,
  onClick,
  kind = "",
  type = "button",
  disabled = false,
  back = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  kind?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  back?: boolean;
}) => (
  <button className={"btn " + kind} type={type} onClick={onClick} disabled={disabled}>
    {back && (
      <span className="btnBackIcon">
        <Arrow />
      </span>
    )}
    {children}
    {!back && <Arrow />}
  </button>
);
const Eye = ({ children, light = false }: { children: ReactNode; light?: boolean }) => (
  <div className={"eye " + (light ? "light" : "")}>
    <span />
    {children}
  </div>
);
const Img = ({
  src,
  alt = "",
  priority = false,
}: {
  src: string;
  alt?: string;
  priority?: boolean;
}) => (
  <div className="img">
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
    />
  </div>
);

function Header({
  c,
  lang,
  setLang,
  go,
  page,
}: {
  c: C;
  lang: Lang;
  setLang: (x: Lang) => void;
  go: (x: Page) => void;
  page: Page;
}) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navigate = (p: Page) => {
    setOpen(false);
    go(p);
  };
  useEffect(() => setOpen(false), [page]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);
  const link = (p: Page, label: string) => (
    <button
      className={page === p ? "active" : ""}
      aria-current={page === p ? "page" : undefined}
      onClick={() => navigate(p)}
    >
      {label}
    </button>
  );
  return (
    <header>
      <div className="nav">
        <Logo go={() => navigate("home")} />
        <nav aria-label={lang === "nl" ? "Hoofdnavigatie" : "Main navigation"}>
          {link("how", c.nav[0])}
          {link("properties", c.nav[1])}
          {link("about", c.nav[2])}
          {link("faq", c.nav[3])}
        </nav>
        <div className="lang" aria-label={lang === "nl" ? "Taal" : "Language"}>
          <button
            lang="nl"
            aria-label="Nederlands"
            aria-pressed={lang === "nl"}
            className={lang === "nl" ? "on" : ""}
            onClick={() => setLang("nl")}
          >
            NL
          </button>
          /
          <button
            lang="en"
            aria-label="English"
            aria-pressed={lang === "en"}
            className={lang === "en" ? "on" : ""}
            onClick={() => setLang("en")}
          >
            EN
          </button>
        </div>
        <button className="navCta" onClick={() => navigate("offer")}>
          {c.nav[4]}
          <Arrow />
        </button>
        <button
          ref={menuButton}
          className="hamb"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={
            lang === "nl"
              ? open
                ? "Menu sluiten"
                : "Menu openen"
              : open
                ? "Close menu"
                : "Open menu"
          }
        >
          {open ? "×" : "☰"}
        </button>
      </div>
      <div id="mobile-navigation" className={"mobile " + (open ? "show" : "")}>
        <nav aria-label={lang === "nl" ? "Mobiele navigatie" : "Mobile navigation"}>
          {link("how", c.nav[0])}
          {link("properties", c.nav[1])}
          {link("about", c.nav[2])}
          {link("faq", c.nav[3])}
          {link("contact", c.final[4])}
        </nav>
        <Btn onClick={() => navigate("offer")}>{c.nav[4]}</Btn>
      </div>
    </header>
  );
}

function FAQ({ items }: { items: Pair[] }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <div className="accordion">
      {items.map(([question, answer], i) => (
        <div className={"faq " + (open === i ? "open" : "")} key={i}>
          <button
            id={`${id}-question-${i}`}
            aria-controls={`${id}-answer-${i}`}
            onClick={() => setOpen(open === i ? -1 : i)}
            aria-expanded={open === i}
          >
            {question}
            <i aria-hidden="true">{open === i ? "−" : "+"}</i>
          </button>
          <div
            id={`${id}-answer-${i}`}
            role="region"
            aria-labelledby={`${id}-question-${i}`}
            aria-hidden={open !== i}
          >
            <p>{answer}</p>
          </div>
        </div>
      ))}{" "}
    </div>
  );
}

function Lead({ c, go, lang }: { c: C; go: (x: Page) => void; lang: Lang }) {
  const [d, setD] = useState<Draft>(() => normalizeDraft(readDraft("lead")));
  return (
    <form
      className="lead"
      onSubmit={(e) => {
        e.preventDefault();
        writeStored("lead", JSON.stringify(d));
        go("offer");
      }}
    >
      <b>
        <span>01</span>
        {c.form[3]}
      </b>
      <Select
        label={c.form[0]}
        name="type"
        d={d}
        setD={setD}
        choose={c.form[4]}
        opts={propertyOptions(c)}
      />
      <Field
        lang={lang}
        label={c.form[1]}
        name="postcode"
        d={d}
        setD={setD}
        autoComplete="postal-code"
      />
      <Select
        label={c.form[2]}
        name="status"
        d={d}
        setD={setD}
        choose={c.form[4]}
        opts={rentalOptions(c)}
      />
      <Btn type="submit">{c.form[3]}</Btn>
    </form>
  );
}

function Final({ c, go }: { c: C; go: (x: Page) => void }) {
  return (
    <section className="final">
      <div>
        <Eye light>{c.final[0]}</Eye>
        <h2>{c.final[1]}</h2>
        <p>{c.final[2]}</p>
        <div className="buttons">
          <Btn onClick={() => go("offer")}>{c.final[3]}</Btn>
          <Btn kind="outline dark" onClick={() => go("contact")}>
            {c.final[4]}
          </Btn>
        </div>
      </div>
      <div className="finalMark" aria-hidden="true">
        <img src="/favicon.svg" alt="" />
      </div>
    </section>
  );
}

function Home({ c, go, lang }: { c: C; go: (x: Page) => void; lang: Lang }) {
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="hero">
        <div className="heroText">
          <Eye>{c.hero[0]}</Eye>
          <h1>
            {c.hero[1]}
            <em>{c.hero[2]}</em>
          </h1>
          <p>{c.hero[3]}</p>
          <div className="buttons">
            <Btn onClick={() => go("offer")}>{c.hero[4]}</Btn>
            <Btn kind="outline" onClick={() => go("how")}>
              {c.hero[5]}
            </Btn>
          </div>
        </div>
        <div className="heroImg">
          <Img {...images.homeHero} priority />
          <Lead c={c} go={go} lang={lang} />
        </div>
        <div className="trust">
          {c.trust.map((x) => (
            <span key={x}>
              <Check />
              {x}
            </span>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="split">
          <h2>{c.value[0]}</h2>
          <p>{c.value[1]}</p>
        </div>
        <div className="benefits">
          {c.value[2].map((x, i) => (
            <button
              className="benefitCard"
              type="button"
              key={x}
              onClick={() => go(i === 0 ? "properties" : i === 3 ? "offer" : "how")}
            >
              <span className="benefitNumber" aria-hidden="true">
                0{i + 1}
              </span>
              <h3>{x}</h3>
              <span className="benefitArrow" aria-hidden="true">
                <Arrow />
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="section property">
        <div className="top">
          <div>
            <Eye>{c.properties[0]}</Eye>
            <h2>{c.properties[1]}</h2>
          </div>
          <p>{c.properties[2]}</p>
        </div>
        <PropertyCarousel lang={lang} labels={c.properties[3].map(([label]) => label)}>
          {c.properties[3].map((x, i) => (
            <button className={"prop p" + i} key={x[0]} onClick={() => go("properties")}>
              <Img {...propertyCardImages[i]} alt={x[0]} />
              <div>
                <small>0{i + 1}</small>
                <h3>{x[0]}</h3>
                <p>{x[1]}</p>
                <Arrow />
              </div>
            </button>
          ))}
        </PropertyCarousel>
      </section>
      <section className="section process">
        <Eye>{c.process[0]}</Eye>
        <h2>{c.process[1]}</h2>
        <div className="processGrid">
          <Img {...images.process} />
          <div>
            {c.process[2].map((x, i) => (
              <article key={x[0]}>
                <small>0{i + 1}</small>
                <div>
                  <h3>{x[0]}</h3>
                  <p>{x[1]}</p>
                </div>
              </article>
            ))}
            <Btn onClick={() => go("offer")}>{c.process[3]}</Btn>
          </div>
        </div>
      </section>
      <section className="section why">
        <div className="top">
          <div>
            <Eye>{c.why[0]}</Eye>
            <h2>{c.why[1]}</h2>
          </div>
        </div>
        <div className="bento">
          <Img {...images.consultation} />
          {c.why[2].map((x, i) => (
            <article key={x[0]}>
              <small>0{i + 1}</small>
              <FeatureArt kind={featureKinds[i]} />
              <h3>{x[0]}</h3>
              <p>{x[1]}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="tenants">
        <Img {...images.tenants} />
        <div>
          <Eye light>{c.tenants[0]}</Eye>
          <h2>{c.tenants[1]}</h2>
          <p>{c.tenants[2]}</p>
          <Btn onClick={() => go("properties")}>{c.tenants[3]}</Btn>
        </div>
      </section>
      <OwnerSituations
        lang={lang}
        eyebrow={c.situations[0]}
        title={c.situations[1]}
        items={c.situations[2]}
        onStart={() => go("offer")}
      />
      <section className="section aboutPreview">
        <div>
          <Eye>{c.about[0]}</Eye>
          <h2>{c.about[1]}</h2>
          <p>{c.about[2]}</p>
          <Btn kind="outline" onClick={() => go("about")}>
            {c.about[3]}
          </Btn>
        </div>
        <Img {...images.personalApproach} />
      </section>
      <OwnerTrust lang={lang} onStart={() => go("offer")} />
      <section className="section faqSec">
        <div>
          <Eye>{c.faq[0]}</Eye>
          <h2>{c.faq[1]}</h2>
          <p>{c.faq[2]}</p>
          <Btn kind="outline" onClick={() => go("contact")}>
            {c.faq[3]}
          </Btn>
        </div>
        <FAQ items={c.faq[4]} />
      </section>
      <Final c={c} go={go} />
    </main>
  );
}

function PageHero({
  k,
  title,
  body,
  img,
}: {
  k: string;
  title: string;
  body: string;
  img: { src: string; alt: string };
}) {
  return (
    <section className="pageHero">
      <div>
        <Eye>{k}</Eye>
        <h1>{title}</h1>
        <p>{body}</p>
      </div>
      <Img {...img} priority />
    </section>
  );
}
function How({ c, go }: { c: C; go: (x: Page) => void }) {
  return (
    <main id="main-content" tabIndex={-1}>
      <PageHero k={c.process[0]} title={c.process[1]} body={c.value[1]} img={images.howHero} />
      <section className="section detail">
        {c.process[2].map((x, i) => (
          <article key={x[0]}>
            <small>0{i + 1}</small>
            <div>
              <h2>{x[0]}</h2>
              <p>{x[1]}</p>
            </div>
            <Img {...processImages[i]} alt={x[0]} />
          </article>
        ))}
      </section>
      <section className="info">
        <h2>{c.form[3]}</h2>
        <div>
          <p>{c.properties[2]}</p>
          {c.trust.map((x) => (
            <span key={x}>
              <Check />
              {x}
            </span>
          ))}
          <Btn onClick={() => go("offer")}>{c.process[3]}</Btn>
        </div>
      </section>
      <section className="section faqSec">
        <div>
          <Eye>{c.faq[0]}</Eye>
          <h2>{c.faq[1]}</h2>
        </div>
        <FAQ items={c.faq[4].slice(3)} />
      </section>
      <Final c={c} go={go} />
    </main>
  );
}
function Properties({ c, go }: { c: C; go: (x: Page) => void }) {
  return (
    <main id="main-content" tabIndex={-1}>
      <PageHero
        k={c.properties[0]}
        title={c.properties[1]}
        body={c.properties[2]}
        img={images.propertiesHero}
      />
      <section className="section categories">
        {c.properties[3].map((x, i) => (
          <article key={x[0]}>
            <div>
              <small>0{i + 1}</small>
              <h2>{x[0]}</h2>
              <p>{x[1]}</p>
              <button onClick={() => go("offer")}>
                {c.final[3]}
                <Arrow />
              </button>
            </div>
            <Img {...categoryImages[i]} alt={x[0]} />
          </article>
        ))}
      </section>
      <section className="tenants tenants--light">
        <Img {...images.rentedHome} />
        <div>
          <Eye>{c.tenants[0]}</Eye>
          <h2>{c.tenants[1]}</h2>
          <p>{c.tenants[2]}</p>
        </div>
      </section>
      <Final c={c} go={go} />
    </main>
  );
}
function About({ c, go }: { c: C; go: (x: Page) => void }) {
  return (
    <main id="main-content" tabIndex={-1}>
      <PageHero k={c.about[0]} title={c.about[1]} body={c.about[2]} img={images.aboutHero} />
      <section className="section manifesto">
        <Eye>{c.why[0]}</Eye>
        <h2>{c.why[1]}</h2>
        <p>{c.tenants[2]}</p>
      </section>
      <section className="section valueCards">
        {c.why[2].slice(1).map((x, i) => (
          <article key={x[0]}>
            <small>0{i + 1}</small>
            <FeatureArt kind={featureKinds[i + 1]} />
            <h3>{x[0]}</h3>
            <p>{x[1]}</p>
          </article>
        ))}
      </section>
      <Final c={c} go={go} />
    </main>
  );
}
function FAQPage({ c, go }: { c: C; go: (x: Page) => void }) {
  return (
    <main id="main-content" tabIndex={-1}>
      <PageHero k={c.faq[0]} title={c.faq[1]} body={c.faq[2]} img={images.faqHero} />
      <section className="section faqSec">
        <div>
          <Eye>{c.faq[0]}</Eye>
          <p>{c.faq[2]}</p>
          <Btn kind="outline" onClick={() => go("contact")}>
            {c.faq[3]}
          </Btn>
        </div>
        <FAQ items={c.faq[4]} />
      </section>
      <Final c={c} go={go} />
    </main>
  );
}

const offerText = {
  nl: {
    title: "Vertel ons over uw vastgoed.",
    sub: "U kunt uw gegevens tussentijds rustig controleren en aanpassen.",
    steps: ["Vastgoed", "Verhuur", "Contact", "Controleren"],
    next: "Doorgaan",
    back: "Terug",
    submit: "Aanvraag versturen",
    privacy: "Ik ga akkoord met de verwerking van mijn gegevens voor deze aanvraag.",
    thanks: "Bedankt voor het delen van uw vastgoedgegevens.",
    done: "Uw aanvraag is ontvangen. De persoonlijke details zijn privé opgeslagen. Bewaar uw referentie voor vervolgcontact.",
  },
  en: {
    title: "Tell us about your property.",
    sub: "You can review and adjust your details at every stage.",
    steps: ["Property", "Rental", "Contact", "Review"],
    next: "Continue",
    back: "Back",
    submit: "Send request",
    privacy: "I agree to the processing of my information for this request.",
    thanks: "Thank you for sharing your property details.",
    done: "Your request has been received. Your personal details are stored privately. Keep your reference for follow-up.",
  },
};
const Field = ({
  label,
  name,
  d,
  setD,
  lang,
  type = "text",
  optional = false,
  min,
  max,
  step,
  autoComplete,
  readOnly = false,
}: {
  label: string;
  name: string;
  d: Draft;
  setD: (x: Draft) => void;
  lang: Lang;
  type?: string;
  optional?: boolean;
  min?: number;
  max?: number;
  step?: number;
  autoComplete?: string;
  readOnly?: boolean;
}) => {
  const [badEmail, setBadEmail] = useState(false);
  const hintId = useId();
  const hint =
    lang === "nl"
      ? "Gebruik een geldig e-mailadres, bijvoorbeeld naam@example.com."
      : "Use a valid email address, for example name@example.com.";
  return (
    <div className="formField">
      <label>
        {label}
        <input
          name={name}
          type={type}
          required={!optional}
          readOnly={readOnly}
          minLength={name === "name" ? 2 : undefined}
          min={min}
          max={max}
          step={step}
          autoComplete={autoComplete}
          placeholder={type === "email" ? "name@example.com" : undefined}
          maxLength={
            type === "number"
              ? undefined
              : (
                  {
                    name: 120,
                    email: 254,
                    phone: 40,
                    postcode: 16,
                    city: 100,
                    address: 200,
                    subject: 200,
                  } as Record<string, number>
                )[name] || 200
          }
          value={d[name] || ""}
          aria-invalid={badEmail || undefined}
          aria-describedby={badEmail ? hintId : undefined}
          onChange={(event) => {
            event.target.setCustomValidity("");
            setBadEmail(false);
            setD({ ...d, [name]: event.target.value });
          }}
          onBlur={(event) => {
            if (type === "email") {
              event.target.setCustomValidity("");
              setBadEmail(event.target.validity.typeMismatch);
            }
          }}
          onInvalid={(event) => {
            if (type === "email" && event.currentTarget.validity.typeMismatch) {
              event.currentTarget.setCustomValidity(hint);
              setBadEmail(true);
            }
          }}
        />
      </label>
      {badEmail && (
        <p className="fieldHint" id={hintId} role="status">
          {hint}
        </p>
      )}
    </div>
  );
};
const Select = ({
  label,
  name,
  d,
  setD,
  opts,
  choose,
}: {
  label: string;
  name: string;
  d: Draft;
  setD: (x: Draft) => void;
  opts: Option[];
  choose: string;
}) => (
  <label>
    {label}
    <select
      className="formSelect"
      name={name}
      required
      value={d[name] || ""}
      onChange={(e) => setD({ ...d, [name]: e.target.value })}
    >
      <option value="">{choose}</option>
      {opts.map((x) => (
        <option key={x.value} value={x.value}>
          {x.label}
        </option>
      ))}
    </select>
  </label>
);

function Offer({ c, lang, go }: { c: C; lang: Lang; go: (x: Page) => void }) {
  const o = offerText[lang];
  const [d, setD] = useState<Draft>(() =>
    normalizeDraft({ ...readDraft("offerDraft"), ...readDraft("lead") }),
  );
  const [step, setStep] = useState(0),
    [done, setDone] = useState(false),
    [loading, setLoading] = useState(false),
    [consent, setConsent] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null),
    previousStep = useRef(step);
  const [error, setError] = useState("");
  const [requestId] = useState(() => readStored("offerRequestId") || crypto.randomUUID());
  const honeypot = useRef("");
  useEffect(() => {
    removeStored("lead");
    writeStored("offerRequestId", requestId);
  }, [requestId]);
  useEffect(() => {
    if (!done) writeStored("offerDraft", JSON.stringify(d));
  }, [d, done]);
  useEffect(() => {
    if (previousStep.current !== step) {
      heading.current?.focus();
      previousStep.current = step;
    }
  }, [step]);
  const update = (value: Draft) => {
    setError("");
    setD(
      value.status === "vacant"
        ? { ...value, rentedUnits: "0" }
        : value.status === "fully"
          ? { ...value, rentedUnits: value.units || "" }
          : value,
    );
  };
  const labels =
    lang === "nl"
      ? [
          "Straat en huisnummer",
          "Plaats",
          "Oppervlakte (m²)",
          "Aantal wooneenheden",
          "Aantal verhuurde eenheden",
          "Maandelijkse huur (optioneel)",
          "Staat van het vastgoed",
          "Volledige naam",
          "E-mailadres",
          "Telefoonnummer (optioneel)",
          "Contactvoorkeur",
        ]
      : [
          "Street address",
          "City",
          "Approximate size (m²)",
          "Residential units",
          "Rented units",
          "Monthly rent (optional)",
          "Property condition",
          "Full name",
          "Email address",
          "Phone number (optional)",
          "Contact preference",
        ];
  const conditions = (
    lang === "nl"
      ? ["Goed onderhouden", "Onderhoud nodig", "Renovatie nodig"]
      : ["Well maintained", "Maintenance needed", "Renovation needed"]
  ).map((label, i) => ({ value: conditionIds[i], label }));
  const preferences = [
    { value: "email", label: lang === "nl" ? "E-mail" : "Email" },
    { value: "phone", label: lang === "nl" ? "Telefoon" : "Phone" },
  ];
  const fieldLabels: Record<string, string> = {
    type: c.form[0],
    address: labels[0],
    postcode: c.form[1],
    city: labels[1],
    size: labels[2],
    units: labels[3],
    status: c.form[2],
    rentedUnits: labels[4],
    income: labels[5],
    condition: labels[6],
    name: labels[7],
    email: labels[8],
    phone: labels[9],
    preference: labels[10],
  };
  const options: Record<string, Option[]> = {
    type: propertyOptions(c),
    status: rentalOptions(c),
    condition: conditions,
    preference: preferences,
  };
  const displayValue = (name: string, value: string) =>
    options[name]?.find((option) => option.value === value)?.label || value;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (loading) return;
    if (step < 3) {
      setStep(step + 1);
      return;
    }
    setLoading(true);
    setError("");
    try {
      await submitEnquiry({
        id: requestId,
        source: "property",
        locale: lang,
        consent,
        public_demo: true,
        website: honeypot.current,
        name: d.name,
        email: d.email,
        phone: d.phone,
        property_data: {
          type: d.type,
          address: d.address,
          postcode: d.postcode,
          city: d.city,
          size: Number(d.size),
          units: Number(d.units),
          rental_status: d.status,
          rented_units:
            d.status === "vacant"
              ? 0
              : d.status === "fully"
                ? Number(d.units)
                : Number(d.rentedUnits),
          monthly_rent: d.income ? Number(d.income) : null,
          condition: d.condition,
          contact_preference: d.preference,
        },
      });
      removeStored("offerDraft");
      removeStored("lead");
      removeStored("offerRequestId");
      setDone(true);
    } catch (failure) {
      setError(submissionMessage(failure, lang));
    } finally {
      setLoading(false);
    }
  };
  if (done)
    return (
      <main id="main-content" tabIndex={-1} className="success" role="status">
        <Check />
        <Eye>{c.final[0]}</Eye>
        <h1>{o.thanks}</h1>
        <p>{o.done}</p>
        <span className="submissionReference">{referenceFor(requestId)}</span>
        <Btn onClick={() => go("home")}>Huurbaken</Btn>
      </main>
    );
  return (
    <main id="main-content" tabIndex={-1} className="offer">
      <aside>
        <Eye>{c.nav[4]}</Eye>
        <h1>{o.title}</h1>
        <p>{o.sub}</p>
        <Img {...images.offer} />
      </aside>
      <section>
        <div
          className="progress"
          aria-label={lang === "nl" ? "Voortgang aanvraag" : "Request progress"}
        >
          {o.steps.map((label, i) => (
            <button
              type="button"
              className={i <= step ? "on" : ""}
              aria-current={i === step ? "step" : undefined}
              disabled={i > step || loading}
              onClick={() => i < step && setStep(i)}
              key={i}
            >
              <span>{i + 1}</span>
              <span className="stepLabel">{label}</span>
            </button>
          ))}
        </div>
        <form onSubmit={submit} aria-busy={loading}>
          <h2 ref={heading} tabIndex={-1}>
            <small>0{step + 1}</small>
            {o.steps[step]}
          </h2>
          <div className="formGrid">
            {step === 0 && (
              <>
                <Select
                  label={c.form[0]}
                  name="type"
                  d={d}
                  setD={update}
                  choose={c.form[4]}
                  opts={propertyOptions(c)}
                />
                <Field
                  lang={lang}
                  label={labels[0]}
                  name="address"
                  d={d}
                  setD={update}
                  autoComplete="street-address"
                />
                <Field
                  lang={lang}
                  label={c.form[1]}
                  name="postcode"
                  d={d}
                  setD={update}
                  autoComplete="postal-code"
                />
                <Field
                  lang={lang}
                  label={labels[1]}
                  name="city"
                  d={d}
                  setD={update}
                  autoComplete="address-level2"
                />
                <Field
                  lang={lang}
                  label={labels[2]}
                  name="size"
                  d={d}
                  setD={update}
                  type="number"
                  min={0.01}
                  step={0.01}
                />
                <Field
                  lang={lang}
                  label={labels[3]}
                  name="units"
                  d={d}
                  setD={update}
                  type="number"
                  min={1}
                  step={1}
                />
              </>
            )}
            {step === 1 && (
              <>
                <Select
                  label={c.form[2]}
                  name="status"
                  d={d}
                  setD={update}
                  choose={c.form[4]}
                  opts={rentalOptions(c)}
                />
                {d.status !== "vacant" && (
                  <Field
                    lang={lang}
                    label={labels[4]}
                    name="rentedUnits"
                    readOnly={d.status === "fully"}
                    d={d}
                    setD={update}
                    type="number"
                    min={1}
                    max={Number(d.units) || undefined}
                    step={1}
                  />
                )}
                <Field
                  lang={lang}
                  label={labels[5]}
                  name="income"
                  d={d}
                  setD={update}
                  type="number"
                  min={0}
                  step={0.01}
                  optional
                />
                <Select
                  label={labels[6]}
                  name="condition"
                  d={d}
                  setD={update}
                  choose={c.form[4]}
                  opts={conditions}
                />
              </>
            )}
            {step === 2 && (
              <>
                <Field
                  lang={lang}
                  label={labels[7]}
                  name="name"
                  d={d}
                  setD={update}
                  autoComplete="name"
                />
                <Field
                  lang={lang}
                  label={labels[8]}
                  name="email"
                  d={d}
                  setD={update}
                  type="email"
                  autoComplete="email"
                />
                <Field
                  lang={lang}
                  label={
                    d.preference === "phone"
                      ? lang === "nl"
                        ? "Telefoonnummer"
                        : "Phone number"
                      : labels[9]
                  }
                  name="phone"
                  d={d}
                  setD={update}
                  type="tel"
                  autoComplete="tel"
                  optional={d.preference !== "phone"}
                />
                <Select
                  label={labels[10]}
                  name="preference"
                  d={d}
                  setD={update}
                  choose={c.form[4]}
                  opts={preferences}
                />
                <label className="check">
                  <input
                    name="consent"
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  <span>
                    {o.privacy}{" "}
                    <a href="/privacy" target="_blank" rel="noopener noreferrer">
                      {lang === "nl" ? "Privacybeleid" : "Privacy policy"}
                    </a>
                  </span>
                </label>
              </>
            )}
            {step === 3 && (
              <div className="review">
                {Object.entries(fieldLabels)
                  .filter(([name]) => d[name])
                  .map(([name, label]) => (
                    <p key={name}>
                      <span>{label}</span>
                      <strong>{displayValue(name, d[name])}</strong>
                    </p>
                  ))}
              </div>
            )}
          </div>
          <label className="formTrap" aria-hidden="true">
            Website
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              onChange={(event) => {
                honeypot.current = event.target.value;
              }}
            />
          </label>
          {error && (
            <p className="formError" role="alert">
              {error}
            </p>
          )}
          <div className="formNav">
            {step > 0 && (
              <Btn back kind="outline" disabled={loading} onClick={() => setStep(step - 1)}>
                {o.back}
              </Btn>
            )}
            <Btn type="submit" disabled={loading}>
              {loading
                ? lang === "nl"
                  ? "Even geduld…"
                  : "Please wait…"
                : step === 3
                  ? o.submit
                  : o.next}
            </Btn>
          </div>
        </form>
      </section>
    </main>
  );
}

function Contact({ c, lang }: { c: C; lang: Lang }) {
  const [sent, setSent] = useState(false),
    [d, setD] = useState<Draft>({}),
    [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  const [requestId] = useState(() => crypto.randomUUID());
  const honeypot = useRef("");
  const tx =
    lang === "nl"
      ? [
          "Hoe kunnen we u helpen?",
          "Heeft u een vraag over uw vastgoed of onze werkwijze? Stuur ons een bericht.",
          "Naam",
          "E-mailadres",
          "Onderwerp",
          "Uw bericht",
          "Ik ga akkoord met de verwerking van mijn gegevens voor dit bericht.",
          "Bericht versturen",
          "Bedankt. Uw bericht is ontvangen en privé opgeslagen.",
        ]
      : [
          "How can we help?",
          "Have a question about your property or our approach? Send us a message.",
          "Name",
          "Email address",
          "Subject",
          "Your message",
          "I agree to the processing of my information for this message.",
          "Send message",
          "Thank you. Your message has been received and stored privately.",
        ];
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      await submitEnquiry({
        id: requestId,
        source: "contact",
        locale: lang,
        name: d.name,
        email: d.email,
        subject: d.subject,
        message: d.message,
        consent,
        public_demo: true,
        website: honeypot.current,
      });
      setSent(true);
    } catch (failure) {
      setError(submissionMessage(failure, lang));
    } finally {
      setLoading(false);
    }
  };
  return (
    <main id="main-content" tabIndex={-1}>
      <PageHero k={c.final[4]} title={tx[0]} body={tx[1]} img={images.contactHero} />
      <section className="section contact">
        <div>
          <h2>{c.about[1]}</h2>
          <p>{c.about[2]}</p>
        </div>
        {sent ? (
          <div className="sent" role="status">
            <Check />
            <h2>{tx[8]}</h2>
            <span className="submissionReference">{referenceFor(requestId)}</span>
          </div>
        ) : (
          <form onSubmit={submit} aria-busy={loading}>
            <Field lang={lang} label={tx[2]} name="name" d={d} setD={setD} autoComplete="name" />
            <Field
              lang={lang}
              label={tx[3]}
              name="email"
              d={d}
              setD={setD}
              type="email"
              autoComplete="email"
            />
            <Field lang={lang} label={tx[4]} name="subject" d={d} setD={setD} />
            <label>
              {tx[5]}
              <textarea
                name="message"
                required
                maxLength={5000}
                value={d.message || ""}
                onChange={(event) => setD({ ...d, message: event.target.value })}
              />
            </label>
            <label className="check">
              <input
                name="consent"
                type="checkbox"
                required
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
              />
              <span>
                {tx[6]}{" "}
                <a href="/privacy" target="_blank" rel="noopener noreferrer">
                  {lang === "nl" ? "Privacybeleid" : "Privacy policy"}
                </a>
              </span>
            </label>
            <label className="formTrap" aria-hidden="true">
              Website
              <input
                name="website"
                tabIndex={-1}
                autoComplete="off"
                onChange={(event) => {
                  honeypot.current = event.target.value;
                }}
              />
            </label>
            {error && (
              <p className="formError" role="alert">
                {error}
              </p>
            )}
            <Btn type="submit" disabled={loading}>
              {loading ? (lang === "nl" ? "Versturen…" : "Sending…") : tx[7]}
            </Btn>
          </form>
        )}
      </section>
    </main>
  );
}
function Legal({ c, lang, type }: { c: C; lang: Lang; type: "privacy" | "legal" }) {
  const privacy = type === "privacy";
  const title = privacy ? c.footer[4] : c.footer[5];
  const intro =
    lang === "nl"
      ? privacy
        ? "Uw gegevens verdienen zorgvuldige behandeling. Hier leest u hoe de website uw informatie verwerkt."
        : "Duidelijke informatie voor uw bezoek aan Huurbaken."
      : privacy
        ? "Your information deserves careful handling. Here is how the website processes your details."
        : "Clear information for your visit to Huurbaken.";
  const sections =
    lang === "nl"
      ? privacy
        ? [
            [
              "Gegevens die u deelt",
              "Bij een aanvraag vragen we om uw contactgegevens en informatie over het vastgoed. Het contactformulier vraagt om uw naam, e-mailadres, onderwerp en bericht. Verzenden kan alleen nadat u toestemming heeft gegeven voor de verwerking.",
            ],
            [
              "Opslag en toegang",
              "Verzonden aanvragen en berichten worden privé opgeslagen. De openbare CRM-weergave toont voorbeeldrecords en anonieme indieningsactiviteit; uw persoonlijke contactgegevens worden daar niet getoond. Uw vastgoedconcept en taalkeuze worden lokaal in uw browser bewaard.",
            ],
            [
              "Vragen over uw gegevens",
              "Heeft u een vraag over uw gegevens of wilt u een verzoek tot inzage, correctie of verwijdering doen? Gebruik ons contactformulier en vermeld de referentie van uw aanvraag, indien beschikbaar.",
            ],
          ]
        : [
            [
              "Over Huurbaken",
              "Huurbaken richt zich op de directe aankoop van verhuurd residentieel vastgoed. Heeft u vragen over onze organisatie of bedrijfsgegevens, neem dan contact met ons op.",
            ],
            [
              "Informatie op deze website",
              "De informatie op deze website geeft een algemeen beeld van onze werkwijze. Een aanvraag is een vrijblijvend vertrekpunt. Eventuele aankoopvoorwaarden worden afzonderlijk besproken en vastgelegd.",
            ],
            [
              "Beelden en perspectieven",
              "De foto's illustreren vastgoed en onze werkwijze; het zijn geen aangeboden objecten. De als illustratief gemarkeerde eigenaarsperspectieven gebruiken fictieve namen en zijn geen klantbeoordelingen.",
            ],
          ]
      : privacy
        ? [
            [
              "Information you share",
              "A property request asks for your contact details and information about the property. The contact form asks for your name, email address, subject and message. Both forms require your consent before submission.",
            ],
            [
              "Storage and access",
              "Submitted requests and messages are stored privately. The public CRM view shows sample records and anonymous submission activity; your personal contact details are not displayed there. Your property draft and language preference are saved locally in your browser.",
            ],
            [
              "Questions about your information",
              "For questions about your information, or requests to access, correct or delete it, please use our contact form. Include your enquiry reference if you have one.",
            ],
          ]
        : [
            [
              "About Huurbaken",
              "Huurbaken focuses on the direct acquisition of rented residential property. Please contact us for questions about our organisation or company details.",
            ],
            [
              "Website information",
              "This website provides a general introduction to our approach. An enquiry is a no-obligation starting point. Any purchase terms are discussed and agreed separately.",
            ],
            [
              "Photography and perspectives",
              "Photography illustrates residential property and our approach; it does not show properties offered for sale. Owner perspectives marked as illustrative use fictional names and are not customer reviews.",
            ],
          ];
  return (
    <main id="main-content" tabIndex={-1} className="legal">
      <Eye>Huurbaken</Eye>
      <h1>{title}</h1>
      <p>{intro}</p>
      <article>
        {sections.map(([heading, body]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
      </article>
    </main>
  );
}

function Footer({
  c,
  lang,
  setLang,
  go,
}: {
  c: C;
  lang: Lang;
  setLang: (x: Lang) => void;
  go: (x: Page) => void;
}) {
  return (
    <footer>
      <div className="footerGrid">
        <div>
          <Logo inverse go={() => go("home")} />
          <p>{c.footer[0]}</p>
        </div>
        <div>
          <b>{c.footer[1]}</b>
          {[
            ["how", c.nav[0]],
            ["about", c.nav[2]],
            ["faq", c.nav[3]],
            ["contact", c.final[4]],
          ].map((x) => (
            <button key={x[0]} onClick={() => go(x[0] as Page)}>
              {x[1]}
            </button>
          ))}
        </div>
        <div>
          <b>{c.footer[2]}</b>
          {c.properties[3].slice(0, 4).map((x) => (
            <button key={x[0]} onClick={() => go("properties")}>
              {x[0]}
            </button>
          ))}
        </div>
      </div>
      <div className="footerBottom">
        <span>
          © {new Date().getFullYear()} Huurbaken. {c.footer[3]}
        </span>
        <div>
          <button onClick={() => setLang(lang === "nl" ? "en" : "nl")}>
            {lang === "nl" ? "EN" : "NL"}
          </button>
          <button onClick={() => go("privacy")}>{c.footer[4]}</button>
          <button onClick={() => go("legal")}>{c.footer[5]}</button>
          <button onClick={() => go("crm")}>CRM</button>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [lang, setL] = useState<Lang>(() => (readStored("lang") === "en" ? "en" : "nl"));
  const [page, setPage] = useState<Page>(pageFromPath);
  const c = content[lang];
  useScrollReveal(page);
  const previousPage = useRef(page);
  const setLang = (value: Lang) => {
    setL(value);
    writeStored("lang", value);
  };
  const go = (value: Page) => {
    if (location.pathname !== routes[value]) history.pushState({}, "", routes[value]);
    setPage(value);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  useEffect(() => {
    document.documentElement.lang = lang;
    const title = {
      home: lang === "nl" ? "Verkoop uw verhuurde woning" : "Sell your rented property",
      how: c.nav[0],
      properties: c.nav[1],
      about: c.nav[2],
      faq: c.faq[0],
      offer: c.nav[4],
      contact: c.final[4],
      privacy: c.footer[4],
      legal: c.footer[5],
      crm: "CRM",
    }[page];
    document.title = `${title} | Huurbaken`;
  }, [lang, page, c]);
  useEffect(() => {
    if (previousPage.current !== page) {
      document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
      previousPage.current = page;
    }
  }, [page]);
  useEffect(() => {
    const change = () => setPage(pageFromPath());
    addEventListener("popstate", change);
    return () => removeEventListener("popstate", change);
  }, []);
  const pages: Record<Page, ReactNode> = {
    home: <Home c={c} go={go} lang={lang} />,
    how: <How c={c} go={go} />,
    properties: <Properties c={c} go={go} />,
    about: <About c={c} go={go} />,
    faq: <FAQPage c={c} go={go} />,
    offer: <Offer c={c} lang={lang} go={go} />,
    contact: <Contact c={c} lang={lang} />,
    privacy: <Legal c={c} lang={lang} type="privacy" />,
    legal: <Legal c={c} lang={lang} type="legal" />,
    crm: (
      <Suspense
        fallback={
          <main id="main-content" className="crmAuth" role="status">
            {lang === "nl" ? "CRM laden…" : "Loading CRM…"}
          </main>
        }
      >
        <CRM lang={lang} setLang={setLang} goHome={() => go("home")} />
      </Suspense>
    ),
  };
  if (page === "crm") return pages.crm;
  return (
    <>
      <a className="skipLink" href="#main-content">
        {lang === "nl" ? "Naar de inhoud" : "Skip to content"}
      </a>
      <Header c={c} lang={lang} setLang={setLang} go={go} page={page} />
      {pages[page]}
      <Footer c={c} lang={lang} setLang={setLang} go={go} />
    </>
  );
}
