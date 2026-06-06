import { OFFERS } from './data/offers';
import { DossierHeader } from './components/dossier-header';
import { DossierInfoBanner } from './components/dossier-info-banner';
import { OffersList } from './components/offers-list';

export default function Files() {
  return (
    <div className="min-h-svh bg-dark-bg px-6 py-8 text-dark-text-primary">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <DossierHeader />
        <DossierInfoBanner activeOffersCount={OFFERS.length} />
        <OffersList offers={OFFERS} />
      </div>
    </div>
  );
}

