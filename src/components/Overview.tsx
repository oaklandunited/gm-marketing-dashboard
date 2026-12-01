import { useBrandContext } from '../hooks/useBrandContext';

export function Overview() {
  const { brand } = useBrandContext();
  const { overview, quickLinks, tagline } = brand;

  return (
    <section className="panel overview" aria-labelledby="overview-title">
      <header className="panel__header">
        <p className="eyebrow">Brand overview</p>
        <h2 id="overview-title">{brand.name}</h2>
        <p className="lede">{tagline}</p>
      </header>

      <div className="overview__grid">
        <article className="block">
          <h3>Positioning</h3>
          <p>{overview.positioning}</p>
        </article>

        <article className="block block--cta">
          <h3>Primary CTA</h3>
          <a className="btn btn--primary" href={overview.primaryCtaUrl} target="_blank" rel="noreferrer">
            {overview.primaryCta}
          </a>
          {overview.secondaryCta && overview.secondaryCtaUrl ? (
            <a
              className="btn btn--ghost"
              href={overview.secondaryCtaUrl}
              target="_blank"
              rel="noreferrer"
            >
              {overview.secondaryCta}
            </a>
          ) : null}
          <p className="meta">
            Live site:{' '}
            <a href={overview.liveSite} target="_blank" rel="noreferrer">
              {overview.liveSite.replace(/^https?:\/\//, '')}
            </a>
          </p>
          <p className="meta">{overview.contact}</p>
        </article>

        <article className="block">
          <h3>Audience & geo</h3>
          <p>{overview.audience}</p>
          <p className="meta">{overview.geo}</p>
        </article>

        <article className="block">
          <h3>Services</h3>
          <ul className="chip-list">
            {overview.services.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </article>

        <article className="block block--gaps">
          <h3>Gaps before scale</h3>
          <ul className="gap-list">
            {overview.gaps.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </article>

        <article className="block">
          <h3>Quick links</h3>
          <ul className="link-list">
            {quickLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noreferrer">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
