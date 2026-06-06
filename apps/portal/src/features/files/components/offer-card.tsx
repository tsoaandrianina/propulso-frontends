import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';
import { Card } from '@workspace/ui/components/card';
import { cn } from '@workspace/ui/lib/utils';
import { Link } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';
import type { OfferRow } from '../data/offers';

type Props = {
  offer: OfferRow;
};

export function OfferCard({ offer }: Props) {
  return (
    <Card className="border-dark-border bg-dark-card/60 py-0">
      <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="grid size-10 place-items-center rounded-full bg-blue-600/15 text-blue-200 ring-1 ring-inset ring-blue-600/20">
            <span className="text-sm font-semibold tabular-nums">{offer.id}</span>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-dark-text-secondary">
              <span className="font-medium text-dark-text">{offer.lot}</span> · {offer.residence}
            </div>
            <div className="text-sm font-semibold text-white">{offer.title}</div>
            <div className="flex flex-wrap gap-2 pt-1">
              {offer.tags.map((t) => (
                <Badge
                  key={t.label}
                  variant="outline"
                  className={cn('rounded-full border px-2 py-0.5 text-[11px]', t.className)}
                >
                  {t.label}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <div className="text-right">
            <div className="text-xs text-dark-text-secondary">Prix</div>
            <div className="text-lg font-semibold text-white tabular-nums">{offer.priceLabel}</div>
            <div className="mt-1 flex items-center justify-end gap-2">
              <Badge
                variant="outline"
                className={cn('rounded-full border px-2 py-0.5 text-[11px]', offer.statusClassName)}
              >
                {offer.statusLabel}
              </Badge>
            </div>
            <div className="mt-2 text-xs text-dark-text-secondary">{offer.decreaseLabel}</div>
          </div>

          <Button asChild variant="secondary" size="icon" className="bg-dark-bg text-white hover:bg-dark-bg/80">
            <Link to="/files/$offerId" params={{ offerId: offer.id }} aria-label="Ouvrir le dossier">
              <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}

