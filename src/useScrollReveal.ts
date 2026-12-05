import { useEffect } from "react";

export function useScrollReveal(page: string) {
  useEffect(() => {
    if (page === "crm" || !("IntersectionObserver" in window)) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(
        "main:not(.offer):not(.success) > section:not(.hero):not(.pageHero):not(.detail), .detail > article",
      ),
    );
    let observer: IntersectionObserver | undefined;
    const setup = () => {
      observer?.disconnect();
      if (media.matches) {
        targets.forEach((target) => {
          delete target.dataset.reveal;
          delete target.dataset.visible;
        });
        return;
      }
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            (entry.target as HTMLElement).dataset.visible = String(entry.isIntersecting);
          });
        },
        { threshold: 0.04, rootMargin: "0px 0px -24px 0px" },
      );
      targets.forEach((target) => {
        const rect = target.getBoundingClientRect();
        target.dataset.reveal = "true";
        target.dataset.visible = String(rect.top < innerHeight - 24 && rect.bottom > 0);
        observer?.observe(target);
      });
    };
    setup();
    media.addEventListener("change", setup);
    return () => {
      observer?.disconnect();
      media.removeEventListener("change", setup);
      targets.forEach((target) => {
        delete target.dataset.reveal;
        delete target.dataset.visible;
      });
    };
  }, [page]);
}
