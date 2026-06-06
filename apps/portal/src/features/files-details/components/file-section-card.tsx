import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';
import { Card } from '@workspace/ui/components/card';
import { cn } from '@workspace/ui/lib/utils';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { FileItem, FileItemStatus, FileSection } from '../data/file-details';
import { UploadFileSheet } from './upload-file-sheet';

function statusMeta(status: FileItemStatus) {
  switch (status) {
    case 'valid':
      return { label: 'Validé', className: 'bg-emerald-600/15 text-emerald-300 border-emerald-600/25' };
    case 'review':
      return { label: 'En révision', className: 'bg-blue-600/15 text-blue-300 border-blue-600/25' };
    case 'missing':
      return { label: 'À fournir', className: 'bg-slate-600/15 text-slate-300 border-slate-600/25' };
    case 'available':
      return { label: 'Disponible', className: 'bg-purple-600/15 text-purple-300 border-purple-600/25' };
    case 'complete':
      return { label: 'Complet', className: 'bg-emerald-600/15 text-emerald-300 border-emerald-600/25' };
    case 'todo':
      return { label: 'À faire', className: 'bg-slate-600/15 text-slate-300 border-slate-600/25' };
    case 'locked':
      return { label: 'Verrouillé', className: 'bg-slate-700/25 text-slate-300 border-slate-700/30' };
  }
}

function itemIconClasses(status: FileItemStatus) {
  switch (status) {
    case 'valid':
      return 'bg-emerald-600/15 text-emerald-300 ring-emerald-600/20';
    case 'review':
      return 'bg-blue-600/15 text-blue-300 ring-blue-600/20';
    case 'available':
      return 'bg-purple-600/15 text-purple-300 ring-purple-600/20';
    case 'missing':
    case 'todo':
      return 'bg-slate-600/15 text-slate-300 ring-slate-600/20';
    case 'locked':
      return 'bg-slate-700/25 text-slate-400 ring-slate-700/30';
  }
}

function FileRow({ item }: { item: FileItem }) {
  const meta = statusMeta(item.status);
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'grid size-8 place-items-center rounded-lg ring-1 ring-inset',
            itemIconClasses(item.status),
          )}
        >
          <span className="text-xs font-semibold">D</span>
        </div>
        <div className={cn('text-sm', item.status === 'locked' ? 'text-dark-text-secondary' : 'text-white/90')}>
          {item.label}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="outline" className={cn('rounded-full border px-2 py-0.5 text-[11px]', meta.className)}>
          {meta.label}
        </Badge>

        {item.status === 'missing' ? (
          <>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="size-7 bg-dark-bg text-white hover:bg-dark-bg/80"
              aria-label="Ajouter un fichier"
              onClick={() => setOpen(true)}
            >
              <Plus className="size-4" />
            </Button>
            <UploadFileSheet open={open} onOpenChange={setOpen} title={item.label} />
          </>
        ) : null}
      </div>
    </div>
  );
}

export function FileSectionCard({ section }: { section: FileSection }) {
  return (
    <Card className="border-dark-border bg-dark-card/60 py-4">
      <div className="px-6">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-white/90">{section.title}</div>
          {section.summaryLabel ? (
            <Badge
              variant="outline"
              className={cn(
                'rounded-full border px-2 py-0.5 text-[11px]',
                section.summaryClassName ?? 'bg-slate-600/15 text-slate-300 border-slate-600/25',
              )}
            >
              {section.summaryLabel}
            </Badge>
          ) : null}
        </div>

        <div className="mt-3 divide-y divide-dark-border/70">
          {section.items.map((item) => (
            <FileRow key={item.label} item={item} />
          ))}
        </div>

        <div className="mt-4 h-1 w-full rounded-full bg-dark-border">
          <div className="h-1 w-2/3 rounded-full bg-purple-500/90" />
        </div>
      </div>
    </Card>
  );
}

