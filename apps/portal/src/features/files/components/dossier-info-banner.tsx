import { Card } from '@workspace/ui/components/card';
import { Info } from 'lucide-react';

type Props = {
  activeOffersCount: number;
};

export function DossierInfoBanner({ activeOffersCount }: Props) {
  return (
    <Card className="border-dark-border bg-dark-card/60 py-4">
      <div className="flex items-start gap-3 px-6">
        <div className="mt-0.5 grid size-7 place-items-center rounded-full border border-dark-border bg-dark-bg text-dark-text-secondary">
          <Info className="size-4" />
        </div>
        <div className="text-sm text-dark-text-secondary">
          <span className="text-dark-text">
            Vous avez{' '}
            <span className="font-semibold text-white">{activeOffersCount} offres actives</span>.
          </span>{' '}
          Chaque offre possède son propre dossier de documents.
        </div>
      </div>
    </Card>
  );
}

