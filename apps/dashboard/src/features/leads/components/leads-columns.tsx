import type { ColumnDef } from '@tanstack/react-table';
import { Checkbox } from '@workspace/ui/components/checkbox';
import { cn } from '@workspace/ui/lib/utils';
import type { Lead } from '../schemas';

export const columns: ColumnDef<Lead>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all leads"
        className="translate-y-[2px]"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select lead"
        className="translate-y-[2px]"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    meta: {
      className: cn(
        'sticky left-0 z-10 bg-background transition-colors duration-200 group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
      ),
    },
  },
  {
    id: 'pipelineStage',
    accessorKey: 'pipelineStage',
    header: 'Pipeline',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">{row.getValue('pipelineStage') || '-'}</div>
    ),
  },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Statut',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">{row.getValue('status') || '-'}</div>
    ),
  },
  {
    id: 'buyerType',
    accessorKey: 'buyerType',
    header: 'Type acheteur',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">{row.getValue('buyerType') || '-'}</div>
    ),
  },
  {
    id: 'unitsCount',
    accessorKey: 'unitsCount',
    header: 'Unités',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">{row.getValue('unitsCount') ?? '-'}</div>
    ),
  },
  {
    id: 'budget',
    header: 'Budget',
    cell: ({ row }) => {
      const min = row.original.budgetMin;
      const max = row.original.budgetMax;
      if (min == null && max == null) return <div className="w-fit text-nowrap">-</div>;
      if (min != null && max != null) {
        return <div className="w-fit text-nowrap">{min} - {max} €</div>;
      }
      return (
        <div className="w-fit text-nowrap">
          {min != null ? `À partir de ${min} €` : `Jusqu'à ${max} €`}
        </div>
      );
    },
  },
  {
    id: 'offerAmount',
    accessorKey: 'offerAmount',
    header: 'Offre',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">{row.getValue('offerAmount') ?? '-'}</div>
    ),
  },
  {
    id: 'typologies',
    accessorKey: 'typologies',
    header: 'Typologies',
    cell: ({ row }) => {
      const typologies = row.original.typologies;
      return (
        <div className="w-fit text-nowrap">
          {typologies && typologies.length > 0 ? typologies.join(', ') : '-'}
        </div>
      );
    },
  },
];
