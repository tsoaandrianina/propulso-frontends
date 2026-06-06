import type { ColumnDef } from '@tanstack/react-table';
import { Checkbox } from '@workspace/ui/components/checkbox';
import { cn } from '@workspace/ui/lib/utils';
import type { Floor } from '../schemas';
import { DataTableRowActions } from './data-table-row-actions';

export const columns: ColumnDef<Floor>[] = [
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
    id: 'name',
    accessorKey: 'name',
    header: 'Nom',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">{row.getValue('name')}</div>
    ),
  },
  {
    id: 'level',
    accessorKey: 'level',
    header: 'Niveau',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">{row.getValue('level')}</div>
    ),
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
];
