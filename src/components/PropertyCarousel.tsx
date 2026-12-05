import { type ReactNode, useEffect, useId, useRef, useState } from "react";

type Props = { children: ReactNode[]; labels: string[]; lang: "nl" | "en" };
const copy = {
  en: {
    hint: "Swipe to explore",
    previous: "Previous property type",
    next: "Next property type",
    show: "Show",
    region: "Property types",
    position: "Property",
  },
  nl: {
    hint: "Veeg om te ontdekken",
    previous: "Vorig type vastgoed",
    next: "Volgend type vastgoed",
    show: "Toon",
    region: "Typen vastgoed",
    position: "Vastgoed",
  },
};

export function PropertyCarousel({ children, labels, lang }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const id = useId();
  const [active, setActive] = useState(0);
  const t = copy[lang];

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => {
      const cards = Array.from(element.children) as HTMLElement[];
      const start = cards[0]?.offsetLeft || 0;
      let nearest = 0;
      cards.forEach((card, index) => {
        if (
          Math.abs(card.offsetLeft - start - element.scrollLeft) <
          Math.abs(cards[nearest].offsetLeft - start - element.scrollLeft)
        )
          nearest = index;
      });
      setActive(nearest);
    };
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [children.length]);

  const show = (index: number) => {
    const element = track.current;
    const card = element?.children[index] as HTMLElement | undefined;
    if (!element || !card) return;
    const first = element.children[0] as HTMLElement;
    element.scrollTo({
      left: card.offsetLeft - first.offsetLeft,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };

  return (
    <div className="propertyCarousel">
      <div className="carouselControls">
        <div className="carouselToolbar">
          <span className="carouselHint">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4" />
            </svg>
            {t.hint}
          </span>
          <div className="carouselArrows">
            <button
              type="button"
              aria-label={t.previous}
              aria-controls={id}
              disabled={active === 0}
              onClick={() => show(active - 1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 12H5m5-5-5 5 5 5" />
              </svg>
            </button>
            <button
              type="button"
              aria-label={t.next}
              aria-controls={id}
              disabled={active === children.length - 1}
              onClick={() => show(active + 1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14m-5-5 5 5-5 5" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div
        className="propGrid"
        ref={track}
        id={id}
        role="region"
        aria-label={t.region}
        tabIndex={0}
        onKeyDown={(event) => {
          if (
            event.target !== event.currentTarget ||
            event.currentTarget.scrollWidth <= event.currentTarget.clientWidth + 1
          )
            return;
          const index =
            event.key === "ArrowRight"
              ? Math.min(active + 1, children.length - 1)
              : event.key === "ArrowLeft"
                ? Math.max(active - 1, 0)
                : event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? children.length - 1
                    : null;
          if (index !== null) {
            event.preventDefault();
            show(index);
          }
        }}
      >
        {children}
      </div>
      <div className="carouselControls">
        <div className="carouselProgress">
          <div className="carouselDots" role="group" aria-label={t.region}>
            {labels.map((label, index) => (
              <button
                key={label}
                type="button"
                aria-controls={id}
                aria-label={`${t.show} ${label}`}
                aria-current={index === active ? "true" : undefined}
                onClick={() => show(index)}
              >
                <span />
              </button>
            ))}
          </div>
          <span className="carouselCount" role="status" aria-live="polite" aria-atomic="true">
            <span className="visuallyHidden">{t.position} </span>
            {String(active + 1).padStart(2, "0")} / {String(children.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  );
}
