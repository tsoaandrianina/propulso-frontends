import type { OfferRow } from '../data/offers';
import { OfferCard } from './offer-card';

type Props = {
  offers: OfferRow[];
};

export function OffersList({ offers }: Props) {
  return (
    <section className="space-y-4">
      {offers.map((offer) => (
        <OfferCard key={offer.id} offer={offer} />
      ))}
    </section>
  );
}

