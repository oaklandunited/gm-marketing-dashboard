import { BrandSwitcher } from './BrandSwitcher';
import { ModuleNav } from './ModuleNav';
import { Overview } from './Overview';
import { CreativesLibrary } from './CreativesLibrary';
import { CampaignBoard } from './CampaignBoard';
import { ClaimsChecklist } from './ClaimsChecklist';
import { BusinessProfileEditor } from './BusinessProfileEditor';
import { useBrandContext } from '../hooks/useBrandContext';

export function Layout() {
  const { brand, module } = useBrandContext();

  return (
    <div className="app-shell">
      <div className="app-atmosphere" aria-hidden="true" />
      <header className="app-header">
        <div className="app-header__brand">
          <p className="app-mark">GM Marketing</p>
          <h1>{brand.name}</h1>
          <p className="app-header__tag">{brand.tagline}</p>
        </div>
        <div className="app-chrome">
          <BrandSwitcher />
          <ModuleNav />
        </div>
      </header>

      <main className="app-main" key={`${brand.id}-${module}`}>
        {module === 'overview' ? <Overview /> : null}
        {module === 'creatives' ? <CreativesLibrary /> : null}
        {module === 'campaigns' ? <CampaignBoard /> : null}
        {module === 'claims' ? <ClaimsChecklist /> : null}
        {module === 'profile' ? <BusinessProfileEditor /> : null}
      </main>

      <footer className="app-footer">
        <p>
          Shared workflows · per-brand continuity · drafts in localStorage · business profile publish
          via GitHub PR · SiteGround Node SPA
        </p>
      </footer>
    </div>
  );
}
