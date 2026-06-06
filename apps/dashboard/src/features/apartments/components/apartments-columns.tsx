import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@workspace/ui/components/badge';
import { Checkbox } from '@workspace/ui/components/checkbox';
import { StatusBadge } from '@workspace/ui/components/status-badge';
import { ExternalLink, Eye } from 'lucide-react';
import {
  getOrientationLabel,
  type Orientation,
} from '../constants/orientation';
import { formatEuros } from '@/utils/format-money';
import type { Apartment } from '../schemas';
import { DataTableRowActions } from './data-table-row-actions';

export const columns: ColumnDef<Apartment>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all apartments"
        className="translate-y-[2px]"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select apartment"
        className="translate-y-[2px]"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    id: 'program.name',
    header: 'Programme',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">
        {row.original.program ? row.original.program.name : 'No Program'}
      </div>
    ),
  },
  {
    id: 'ref',
    accessorKey: 'ref',
    header: 'Référence',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">{row.getValue('ref')}</div>
    ),
  },
  {
    id: 'typology',
    accessorKey: 'typology',
    header: 'Typologie',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">{row.getValue('typology')}</div>
    ),
  },
  {
    id: 'livingArea',
    accessorKey: 'livingArea',
    header: 'Surface',
    cell: ({ row }) => {
      const livingArea = row.original.livingArea;
      const outdoorArea = row.original.outdoorArea;
      
      // Format area without unnecessary decimals
      const formatArea = (area: number | null | undefined): string => {
        if (area == null || isNaN(area)) {
          return 'N/A';
        }
        return area % 1 === 0 ? area.toString() : area.toFixed(2);
      };
      
      // Handle case where livingArea might be undefined/null
      if (livingArea == null || isNaN(livingArea)) {
        return <div className="w-fit text-nowrap">N/A</div>;
      }
      
      const formattedLivingArea = formatArea(livingArea);
      
      // Check if outdoor area exists and is valid
      const hasOutdoorArea =
        outdoorArea !== undefined &&
        outdoorArea !== null &&
        !isNaN(outdoorArea) &&
        outdoorArea > 0;
      
      const formattedOutdoorArea = hasOutdoorArea ? formatArea(outdoorArea) : null;
      
      return (
        <div className="w-fit text-nowrap">
          <span>{formattedLivingArea} m²</span>
          {hasOutdoorArea && formattedOutdoorArea && (
            <span className="text-muted-foreground text-sm ml-1">
              (+ {formattedOutdoorArea} m² ext.)
            </span>
          )}
        </div>
      );
    },
  },
  {
    id: 'floor',
    accessorFn: (row) => row.floor?.name ?? 'N/A',
    header: 'Étage & Orient.',
    cell: ({ row }) => {
      const floor = row.original.floor?.name ?? 'N/A';
      const orientation = row.original.orientation;
      const parts = [floor];
      if (orientation) {
        parts.push(getOrientationLabel(orientation as Orientation));
      }
      return (
        <div className="w-fit text-nowrap">
          {parts.join(' • ')}
        </div>
      );
    },
  },
  {
    id: 'price',
    accessorKey: 'price',
    header: 'Prix (TTC)',
    cell: ({ row }) => {
      const price = row.getValue<number>('price');
      const livingArea = row.original.livingArea;
      const outdoorArea = row.original.outdoorArea || 0;
      // Calcul de la surface pondérée (même formule que dans le dialog)
      const weightedArea = Math.round((livingArea + outdoorArea * 0.5) * 1.1);
      const pricePerSqm =
        price != null && weightedArea > 0
          ? Math.round(price / weightedArea)
          : null;

      return (
        <div className="w-fit text-nowrap">
          {price != null ? formatEuros(price, { empty: 'N/A' }) : 'N/A'}
          {pricePerSqm != null && (
            <span className="text-muted-foreground ml-2">
              ({pricePerSqm} €/m²)
            </span>
          )}
        </div>
      );
    },
  },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Statut',
    cell: ({ row }) => (
      <StatusBadge className="w-fit text-nowrap" status={row.original.status} />
    ),
  },
  {
    id: 'floorPlans',
    header: 'Plans 2D',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">
        {row.original.floorPlans?.length
          ? `${row.original.floorPlans.length} plan(s)`
          : 'N/A'}
      </div>
    ),
  },
  {
    id: 'renders',
    header: 'Plan 3D',
    cell: ({ row }) => (
      <div className="w-fit text-nowrap">
        {row.original.renders?.length
          ? `${row.original.renders.length} rendu(s)`
          : 'N/A'}
      </div>
    ),
  },
  {
    id: 'virtualTour',
    header: 'Visite virtuelle',
    cell: ({ row }) => {
      const link = row.original.virtualTour;
      return link ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="group"
        >
          <Badge className="inline-flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 transition-colors cursor-pointer">
            <Eye className="w-3.5 h-3.5" />
            Voir
            <ExternalLink className="w-3 h-3 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
          </Badge>
        </a>
      ) : (
        <Badge variant="secondary" className="text-muted-foreground">
          —
        </Badge>
      );
    },
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
];
