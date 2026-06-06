import type { ColumnDef } from '@tanstack/react-table';
import { Checkbox } from '@workspace/ui/components/checkbox';
import type { Program } from '../schemas';
import { DataTableRowActions } from './data-table-row-actions';
type ProgramContact = Program['contact'];

function getLeadName(contact?: ProgramContact | null): string {
  return contact?.company?.name?.trim() || 'N/A';
}

export const columns: ColumnDef<Program>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all programs"
        className="translate-y-[2px]"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select program"
        className="translate-y-[2px]"
      />
    ),
    enableSorting: false,
    enableHiding: false,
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
    id: 'slug',
    accessorKey: 'slug',
    header: 'Slug',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">{row.getValue('slug')}</div>
    ),
  },
  {
    id: 'lead',
    header: 'Lead',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">
        {getLeadName(row.original.contact)}
      </div>
    ),
  },
  {
    id: 'email',
    header: 'Email',
    cell: ({ row }) => {
      return <div className="w-fit text-nowrap">N/A</div>;
    },
  },
  {
    id: 'phone',
    header: 'Téléphone',
    cell: ({ row }) => {
      return <div className="w-fit text-nowrap">N/A</div>;
    },
  },
  {
    id: 'city',
    header: 'Ville',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">
        {row.original.city ? row.original.city : 'N/A'}
      </div>
    ),
  },
  {
    id: 'country',
    header: 'Pays',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">
        {row.original.country ? row.original.country : 'N/A'}
      </div>
    ),
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
];
