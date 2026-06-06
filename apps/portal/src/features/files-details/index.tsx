import { useParams } from '@tanstack/react-router';
import { OFFERS } from '@/features/files/data/offers';
import { BackLink } from './components/back-link';
import { OfferSummaryCard } from './components/offer-summary-card';
import {
  FILE_SECTIONS,
  MOCK_FILE_PROGRESS,
} from './data/file-details';
import { FileProgress } from './components/file-progress';
import { FileSectionsGrid } from './components/file-sections-grid';

export default function FileDetails() {
  const { offerId } = useParams({ from: '/_authenticated/files/$offerId/' });
  const offer = OFFERS.find((o) => o.id === offerId);

  if (!offer) {
    return (
      <div className="min-h-svh bg-dark-bg px-6 py-8 text-dark-text-primary">
        <div className="mx-auto w-full max-w-5xl space-y-6">
          <BackLink />
          <div className="text-sm text-dark-text-secondary">
            Offre introuvable (id: <span className="text-white">{offerId}</span>)
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-dark-bg px-6 py-8 text-dark-text-primary">
      <div className="mx-auto w-full max-w-5xl space-y-4">
        <div className="space-y-2">
          <BackLink />
          <div className="space-y-1">
            <div className="text-sm font-semibold text-white">{offer.title}</div>
            <div className="text-xs text-dark-text-secondary">
              {offer.lot} · {offer.residence}
            </div>
          </div>
        </div>

        <OfferSummaryCard offer={offer} />
        <FileProgress value={MOCK_FILE_PROGRESS} />
        <FileSectionsGrid sections={FILE_SECTIONS} />
      </div>
    </div>
  );
}

