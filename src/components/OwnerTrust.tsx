import { FeatureArt } from "./BrandIllustrations";

type Lang = "nl" | "en";
const names = ["Thomas van Dijk", "Sophie de Vries", "Martin Weber"];
const copy = {
  en: {
    eyebrow: "Clarity before commitment",
    title: "Your property, considered properly.",
    body: "A useful assessment starts with understanding the whole situation. Here is what our conversation is built around.",
    items: [
      ["The property itself", "Its location, type, size and condition."],
      ["The existing tenancy", "The current occupancy and rental arrangements."],
      ["What matters to you", "Your questions, priorities and preferred next step."],
    ],
    cta: "Start with your property",
    sheet: "Your property overview",
    sheetLabels: ["Property", "Rental situation", "Your next step"],
    sheetValues: ["Details considered", "Context understood", "Your decision"],
    sheetFooter: "One property. A considered approach.",
    quotesLabel: "Owner perspectives",
    quotesTitle: "Different owners. A familiar goal.",
    quotesBody:
      "Illustrative owner perspectives with fictional names, reflecting common priorities. These are not customer reviews.",
    example: "Illustrative example",
    quotes: [
      [
        "I want to understand my options while respecting the tenant who already calls it home.",
        "Owner of a rented apartment",
        "agreement",
      ],
      [
        "I need a clear starting point and time to make the right decision for my family.",
        "Owner of an inherited property",
        "privacy",
      ],
      [
        "I want one conversation that takes the whole portfolio into account.",
        "Owner of several rental properties",
        "individual",
      ],
    ],
  },
  nl: {
    eyebrow: "Duidelijkheid vóór een beslissing",
    title: "Uw vastgoed, zorgvuldig bekeken.",
    body: "Een bruikbare beoordeling begint met begrip van de hele situatie. Dit vormt de basis van ons gesprek.",
    items: [
      ["Het vastgoed zelf", "De locatie, het type, de omvang en de staat."],
      ["De bestaande verhuur", "De bezetting en de huidige huurafspraken."],
      ["Wat voor u belangrijk is", "Uw vragen, prioriteiten en gewenste volgende stap."],
    ],
    cta: "Begin met uw vastgoed",
    sheet: "Uw vastgoedoverzicht",
    sheetLabels: ["Vastgoed", "Verhuursituatie", "Uw volgende stap"],
    sheetValues: ["Gegevens bekeken", "Context begrepen", "Uw beslissing"],
    sheetFooter: "Eén object. Een zorgvuldige aanpak.",
    quotesLabel: "Perspectieven van eigenaren",
    quotesTitle: "Andere eigenaren. Een herkenbaar doel.",
    quotesBody:
      "Illustratieve eigenaarsperspectieven met fictieve namen, gebaseerd op herkenbare wensen. Dit zijn geen klantbeoordelingen.",
    example: "Illustratief voorbeeld",
    quotes: [
      [
        "Ik wil mijn mogelijkheden begrijpen, met respect voor de huurder die er al woont.",
        "Eigenaar van een verhuurd appartement",
        "agreement",
      ],
      [
        "Ik zoek een helder vertrekpunt en de tijd om voor mijn familie de juiste beslissing te nemen.",
        "Eigenaar van geërfd vastgoed",
        "privacy",
      ],
      [
        "Ik wil één gesprek waarin de hele portefeuille wordt meegenomen.",
        "Eigenaar van meerdere huurwoningen",
        "individual",
      ],
    ],
  },
};
export function OwnerTrust({ lang, onStart }: { lang: Lang; onStart: () => void }) {
  const t = copy[lang];
  return (
    <>
      <section className="section assessmentSection">
        <div className="assessmentText">
          <div className="eye">
            <span />
            {t.eyebrow}
          </div>
          <h2>{t.title}</h2>
          <p>{t.body}</p>
          <ul>
            {t.items.map(([title, body], i) => (
              <li key={i}>
                <span className="assessmentCheck" aria-hidden="true">
                  ✓
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ul>
          <button className="btn" onClick={onStart}>
            {t.cta}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14m-5-5 5 5-5 5" />
            </svg>
          </button>
        </div>
        <div className="assessmentCanvas" aria-hidden="true">
          <span className="assessmentOrbit orbitOne" />
          <span className="assessmentOrbit orbitTwo" />
          <div className="assessmentSheet">
            <div className="sheetBrand">
              <img src="/logo.svg" alt="" />
              <span>01 / 03</span>
            </div>
            <h3>{t.sheet}</h3>
            <div className="sheetBuilding">
              <FeatureArt kind="individual" />
            </div>
            {t.sheetLabels.map((label, i) => (
              <div className="sheetRow" key={i}>
                <span>{label}</span>
                <strong>{t.sheetValues[i]}</strong>
                <i>✓</i>
              </div>
            ))}
            <div className="sheetFooter">
              <img src="/favicon.svg" alt="" />
              <span>{t.sheetFooter}</span>
            </div>
          </div>
          <div className="assessmentSeal">
            <svg viewBox="0 0 24 24">
              <path d="m5 12 4 4L19 7" />
            </svg>
          </div>
        </div>
      </section>
      <section className="ownerPerspectives">
        <div className="ownerPerspectivesInner">
          <div className="perspectiveHeading">
            <div>
              <div className="eye">
                <span />
                {t.quotesLabel}
              </div>
              <h2>{t.quotesTitle}</h2>
            </div>
            <p>{t.quotesBody}</p>
          </div>
          <div className="perspectiveGrid">
            {t.quotes.map(([quote, role, kind], i) => (
              <figure key={i}>
                <div className="perspectiveTop">
                  <span>{t.example}</span>
                  <span className="quoteGlyph" aria-hidden="true">
                    “
                  </span>
                </div>
                <blockquote>{quote}</blockquote>
                <figcaption>
                  <div className="perspectiveIcon">
                    <FeatureArt kind={kind as "agreement" | "privacy" | "individual"} />
                  </div>
                  <span className="perspectivePerson">
                    <strong>{names[i]}</strong>
                    <span>{role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
