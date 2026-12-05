import { useId } from "react";

type Props = {
  lang: "nl" | "en";
  eyebrow: string;
  title: string;
  items: string[];
  onStart: () => void;
};
const copy = {
  en: {
    intro:
      "Every owner has a different starting point. We take the time to understand yours, alongside the property and its existing tenancy.",
    cta: "Discuss your property",
    note: "A conversation first. A decision when you are ready.",
    details: [
      "Ready to spend less time managing a rental? We can discuss a sale with the existing tenancy in mind, so you can consider your next step.",
      "An inherited property can bring unfamiliar responsibilities. Start with the details you have; we can talk through the property and rental situation together.",
      "Whether you are considering one property or several, we look at the assets and your priorities together to understand the sale you have in mind.",
      "If your priorities are changing, explore what selling could look like. You can review a proposal and decide whether the timing and terms suit you.",
      "When one rental investment no longer fits your plans, a direct conversation can help you explore a sale without waiting for the property to become vacant.",
    ],
  },
  nl: {
    intro:
      "Iedere eigenaar heeft een ander vertrekpunt. We nemen de tijd om uw situatie te begrijpen, samen met het vastgoed en de bestaande verhuur.",
    cta: "Bespreek uw vastgoed",
    note: "Eerst een gesprek. Een beslissing wanneer u eraan toe bent.",
    details: [
      "Wilt u minder tijd besteden aan het beheer van uw verhuurde woning? We bespreken een mogelijke verkoop met aandacht voor de bestaande huursituatie.",
      "Een geërfde woning kan onbekende verantwoordelijkheden met zich meebrengen. Begin met de gegevens die u heeft; we bekijken het vastgoed en de verhuur samen.",
      "Of u nu één object of meerdere woningen overweegt te verkopen: we kijken naar het vastgoed én uw prioriteiten om uw plannen goed te begrijpen.",
      "Veranderen uw prioriteiten? Ontdek hoe een verkoop eruit kan zien. U bekijkt een voorstel en bepaalt zelf of het moment en de voorwaarden bij u passen.",
      "Past een verhuurde woning niet meer bij uw plannen? Een direct gesprek helpt u de mogelijkheden te verkennen, zonder te wachten tot de woning leegstaat.",
    ],
  },
};

export function OwnerSituations({ lang, eyebrow, title, items, onStart }: Props) {
  const id = useId();
  const t = copy[lang];
  return (
    <section className="section ownerSituations" aria-labelledby={`${id}-heading`}>
      <div className="situationIntro">
        <div className="eye">
          <span />
          {eyebrow}
        </div>
        <h2 id={`${id}-heading`}>{title}</h2>
        <p>{t.intro}</p>
        <button type="button" className="btn" onClick={onStart}>
          {t.cta}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14m-5-5 5 5-5 5" />
          </svg>
        </button>
        <span className="situationNote">{t.note}</span>
      </div>
      <div className="situationList">
        {items.map((item, index) => (
          <details className="situationItem" name={id} open={index === 0} key={item}>
            <summary>
              <span className="situationNumber" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{item}</h3>
              <span className="situationToggle" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M5 12h14M12 5v14" />
                </svg>
              </span>
            </summary>
            <p>{t.details[index]}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
