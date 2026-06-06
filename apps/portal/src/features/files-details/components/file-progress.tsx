import { Card } from '@workspace/ui/components/card';

type Props = {
  value: number; // 0..100
};

export function FileProgress({ value }: Props) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <Card className="border-dark-border bg-dark-card/60 py-4">
      <div className="px-6">
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium text-white/90">Progression du dossier</div>
          <div className="text-sm font-semibold text-white tabular-nums">{safe}%</div>
        </div>
        <div className="mt-3 h-2 w-full rounded-full bg-dark-border">
          <div
            className="h-2 rounded-full bg-purple-500"
            style={{ width: `${safe}%` }}
            aria-label="Progression du dossier"
          />
        </div>
      </div>
    </Card>
  );
}

