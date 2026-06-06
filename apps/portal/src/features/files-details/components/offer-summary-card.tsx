import { Badge } from '@workspace/ui/components/badge';
import { Card } from '@workspace/ui/components/card';
import { cn } from '@workspace/ui/lib/utils';
import { Home } from 'lucide-react';
import type { OfferRow } from '@/features/files/data/offers';

type Props = {
  offer: OfferRow;
};

export function OfferSummaryCard({ offer }: Props) {
  return (
    <Card className="border-dark-border bg-dark-card/60 py-0">
      <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="grid size-10 place-items-center rounded-lg bg-blue-600/15 text-blue-200 ring-1 ring-inset ring-blue-600/20">
            <Home className="size-5" />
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

        <div className="text-right">
          <div className="text-xs text-dark-text-secondary">Prix de réservation</div>
          <div className="text-lg font-semibold text-white tabular-nums">{offer.priceLabel}</div>
          <div className="mt-1 flex items-center justify-end gap-2">
            <Badge
              variant="outline"
              className={cn('rounded-full border px-2 py-0.5 text-[11px]', offer.statusClassName)}
            >
              {offer.statusLabel}
            </Badge>
          </div>
        </div>
      </div>
    </Card>
  );
}

