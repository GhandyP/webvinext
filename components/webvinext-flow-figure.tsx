type WebVinextFlowFigureProps = {
  variant: "home" | "detail";
};

const captions = {
  home: "An explanatory view of my own site's content path—not a client result.",
  detail: "An explanatory architecture view based on this repository, not a client screenshot.",
} as const;

const homeFlowSteps = ["MDX", "Modules", "App", "Worker"] as const;

export function WebVinextFlowFigure({ variant }: WebVinextFlowFigureProps) {
  return (
    <figure className={`webvinext-flow webvinext-flow--${variant}`}>
      {variant === "home" ? (
        <>
          <p className="webvinext-flow__eyebrow">How content reaches the page</p>
          <ol className="webvinext-flow__steps">
            {homeFlowSteps.map((label, index) => (
              <li className="webvinext-flow__step" key={label}>
                <span className="webvinext-flow__label">{label}</span>
                {index < homeFlowSteps.length - 1 ? (
                  <span className="webvinext-flow__connector" aria-hidden="true" />
                ) : null}
              </li>
            ))}
          </ol>
        </>
      ) : (
        <img
          src="/images/webvinext-flow.svg"
          width={840}
          height={380}
          alt="MDX source becomes generated content modules, feeds the Vinext and React App Router, and runs on a Cloudflare Worker."
          loading="lazy"
          decoding="async"
        />
      )}
      <figcaption>{captions[variant]}</figcaption>
    </figure>
  );
}
