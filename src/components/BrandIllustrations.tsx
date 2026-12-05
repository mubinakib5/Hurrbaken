type FeatureKind = "agreement" | "conversation" | "privacy" | "individual";

export function FeatureArt({ kind, className = "" }: { kind: FeatureKind; className?: string }) {
  return (
    <svg
      className={`featureArt ${className}`}
      viewBox="0 0 180 132"
      aria-hidden="true"
      focusable="false"
    >
      <circle className="artWash" cx="105" cy="66" r="51" />
      {kind === "agreement" && (
        <>
          <path className="artPaper" d="M48 19h61l21 22v72H48Z" />
          <path d="M109 19v23h21M64 55h47M64 67h39M64 79h26" />
          <path className="artAccent" d="m89 91 12-8 12 8v16H89Z" />
          <path d="m84 91 17-12 17 12M97 107V97h8v10" />
        </>
      )}
      {kind === "conversation" && (
        <>
          <path className="artPaper" d="M29 28h88v51H72L51 96V79H29Z" />
          <path className="artAccent" d="M94 62h55v41h-15v14l-19-14H94Z" />
          <path d="M45 45h55M45 58h34M107 77h28M107 88h17" />
        </>
      )}
      {kind === "privacy" && (
        <>
          <path className="artPaper" d="m90 17 45 17v29c0 25-20 42-45 54-25-12-45-29-45-54V34Z" />
          <path className="artAccent" d="M69 58h42v31H69Z" />
          <path d="M77 58v-9a13 13 0 0 1 26 0v9M90 70v8" />
          <circle cx="90" cy="69" r="2" />
        </>
      )}
      {kind === "individual" && (
        <>
          <path className="artPaper" d="M31 37 76 18l72 27-45 21Z" />
          <path className="artAccent" d="m31 57 72 28 45-21v20l-45 23-72-29Z" />
          <path d="m31 37 72 29 45-21M103 66v41M52 48l43-20M74 57l43-20M52 68l26 10M119 79l14-7" />
        </>
      )}
    </svg>
  );
}
export const featureKinds: FeatureKind[] = ["agreement", "conversation", "privacy", "individual"];
