'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Check, ChevronsUpDown } from 'lucide-react';
import { FaFileExcel } from 'react-icons/fa6';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import { Button } from '@workspace/ui/components/button';
import { Checkbox } from '@workspace/ui/components/checkbox';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@workspace/ui/components/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@workspace/ui/components/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';
import { ScrollArea } from '@workspace/ui/components/scroll-area';
import { cn } from '@workspace/ui/lib/utils';
import { useInfiniteProgramsQuery } from '@/hooks/api/query/use-programs';
import {
  importApartments,
  validateApartmentImport,
  type ApartmentImportItem,
  type ApartmentImportValidationError,
} from '../services';

const ORIENTATION_MAP: Record<string, string> = {
  'sud': 'SOUTH',
  'nord': 'NORTH',
  'est': 'EAST',
  'ouest': 'WEST',
  'nord-est': 'NORTH_EAST',
  'nord-ouest': 'NORTH_WEST',
  'sud-est': 'SOUTH_EAST',
  'sud-ouest': 'SOUTH_WEST',
  'traversant': 'THROUGH',
};

const STATUS_MAP: Record<string, string> = {
  'libre': 'AVAILABLE',
  'disponible': 'AVAILABLE',
  'optionné': 'OPTIONED',
  'optionne': 'OPTIONED',
  'réservé': 'RESERVED',
  'reserve': 'RESERVED',
  'acté': 'SIGNED',
  'acte': 'SIGNED',
  'livré': 'DELIVERED',
  'livre': 'DELIVERED',
  'indisponible': 'UNAVAILABLE',
};

const normalizeOrientation = (val: string): string => {
  const lower = val.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const withAccents = val.toLowerCase().trim();
  return ORIENTATION_MAP[withAccents] ?? ORIENTATION_MAP[lower] ?? val.toUpperCase().trim();
};

const normalizeStatus = (val: string): string => {
  const lower = val.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const withAccents = val.toLowerCase().trim();
  return STATUS_MAP[withAccents] ?? STATUS_MAP[lower] ?? val.toUpperCase().trim();
};

type FieldKey =
  | 'ignore'
  | 'ref'
  | 'building'
  | 'typology'
  | 'livingArea'
  | 'outdoorArea'
  | 'orientation'
  | 'numberOfParkings'
  | 'price'
  | 'status'
  | 'floor';

const FIELD_OPTIONS: { value: FieldKey; label: string; keywords: string[]; required?: boolean }[] =
  [
    { value: 'ignore', label: 'Ignorer', keywords: [] },
    {
      value: 'ref',
      label: 'Référence',
      keywords: ['ref', 'reference', 'référence', 'lot', 'numero', 'numéro', 'id'],
      required: true,
    },
    {
      value: 'building',
      label: 'Bâtiment',
      keywords: ['batiment', 'bâtiment', 'bat', 'building', 'immeuble'],
    },
    {
      value: 'typology',
      label: 'Typologie',
      keywords: ['typo', 'typologie', 'typology', 'type'],
      required: true,
    },
    {
      value: 'livingArea',
      label: 'Surface habitable (m²)',
      keywords: ['surface', 'hab', 'habitable', 'living', 'area', 'superficie'],
    },
    {
      value: 'outdoorArea',
      label: 'Surface extérieure (m²)',
      keywords: ['exterieur', 'extérieur', 'outdoor', 'terrasse', 'balcon', 'jardin'],
    },
    {
      value: 'orientation',
      label: 'Orientation',
      keywords: ['orientation', 'expo', 'exposition'],
    },
    {
      value: 'numberOfParkings',
      label: 'Parkings',
      keywords: ['parking', 'garage', 'stationnement', 'nb parking'],
    },
    {
      value: 'price',
      label: 'Prix (TTC)',
      keywords: ['prix', 'price', 'tarif', 'cout', 'coût', 'ttc'],
    },
    {
      value: 'status',
      label: 'Statut',
      keywords: ['statut', 'status', 'etat', 'état', 'disponibilite', 'disponibilité'],
    },
    {
      value: 'floor',
      label: 'Étage',
      keywords: ['etage', 'étage', 'floor', 'niveau'],
    },
  ];

const normalizeHeader = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const autoMapHeaders = (headers: string[]): FieldKey[] => {
  const used = new Set<FieldKey>();
  return headers.map((header) => {
    const normalized = normalizeHeader(header);
    const match = FIELD_OPTIONS.find((option) => {
      if (option.value === 'ignore' || used.has(option.value)) return false;
      return option.keywords.some((kw) => normalized.includes(normalizeHeader(kw)));
    });
    const field = match?.value ?? 'ignore';
    if (field !== 'ignore') used.add(field);
    return field;
  });
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApartmentsImportDialog({ open, onOpenChange }: Props) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [programId, setProgramId] = useState<number | null>(null);
  const [programSearch, setProgramSearch] = useState('');
  const [openProgram, setOpenProgram] = useState(false);

  const [fileName, setFileName] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Array<Array<string | number | null>>>([]);
  const [rowNumbers, setRowNumbers] = useState<number[]>([]);
  const [mapping, setMapping] = useState<FieldKey[]>([]);
  const [updateDuplicates, setUpdateDuplicates] = useState(false);

  const [isTesting, setIsTesting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ApartmentImportValidationError[]>([]);
  const [testPassed, setTestPassed] = useState(false);
  const errorsRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const { programs, setSearch } = useInfiniteProgramsQuery({ pageSize: 10 });
  const selectedProgramName = programs.find((p) => p.id === programId)?.name ?? null;

  const requiredMissing = useMemo(() => {
    const required: FieldKey[] = ['ref', 'typology'];
    return required.filter((f) => !mapping.includes(f));
  }, [mapping]);

  const resetState = () => {
    setProgramId(null);
    setProgramSearch('');
    setFileName(null);
    setHeaders([]);
    setRows([]);
    setRowNumbers([]);
    setMapping([]);
    setValidationErrors([]);
    setTestPassed(false);
    setUpdateDuplicates(false);
  };

  useEffect(() => {
    if (!open) resetState();
  }, [open]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const isCsv = file.name.toLowerCase().endsWith('.csv');
      const workbook = isCsv
        ? XLSX.read(await file.text(), { type: 'string' })
        : XLSX.read(await file.arrayBuffer(), { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) {
        toast.error('Aucune feuille trouvée dans le fichier.');
        return;
      }
      const sheet = workbook.Sheets[sheetName];
      const content = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        blankrows: false,
        defval: null,
      }) as Array<Array<string | number | null>>;

      if (content.length < 2) {
        toast.error("Le fichier doit contenir une ligne d'en-têtes et des données.");
        return;
      }

      const headerRow = content[0].map((cell) => (cell == null ? '' : String(cell)));
      const dataRows = content
        .slice(1)
        .filter((row) => row.some((cell) => cell != null && String(cell).trim() !== ''));
      const dataRowNumbers = content
        .slice(1)
        .map((_, i) => i + 2)
        .filter((_, i) =>
          content.slice(1)[i].some((cell) => cell != null && String(cell).trim() !== ''),
        );

      setFileName(file.name);
      setHeaders(headerRow);
      setRows(dataRows);
      setRowNumbers(dataRowNumbers);
      setMapping(autoMapHeaders(headerRow));
      setValidationErrors([]);
      setTestPassed(false);
    } catch {
      toast.error('Impossible de lire le fichier.');
    }
  };

  const handleMappingChange = (index: number, value: FieldKey) => {
    setMapping((current) => {
      const next = [...current];
      if (value !== 'ignore') {
        const existing = next.findIndex((f, i) => f === value && i !== index);
        if (existing !== -1) next[existing] = 'ignore';
      }
      next[index] = value;
      return next;
    });
    setValidationErrors([]);
    setTestPassed(false);
  };

  const buildPayload = () => {
    const apartments: ApartmentImportItem[] = [];
    const mappedRowNumbers: number[] = [];

    rows.forEach((row, rowIndex) => {
      const item: ApartmentImportItem = { ref: '', typology: '' };
      let hasValue = false;

      mapping.forEach((field, colIndex) => {
        if (field === 'ignore') return;
        const raw = row[colIndex];
        const strVal = raw == null ? null : String(raw).trim();
        const numVal = raw == null ? null : Number(raw);

        if (strVal) hasValue = true;

        if (field === 'ref') item.ref = strVal ?? '';
        else if (field === 'building') item.building = strVal ?? undefined;
        else if (field === 'typology') item.typology = strVal ? strVal.toUpperCase().trim() : '';
        else if (field === 'livingArea') item.livingArea = isNaN(numVal!) ? undefined : numVal!;
        else if (field === 'outdoorArea') item.outdoorArea = isNaN(numVal!) ? undefined : numVal!;
        else if (field === 'orientation') item.orientation = strVal ? normalizeOrientation(strVal) : undefined;
        else if (field === 'numberOfParkings')
          item.numberOfParkings = isNaN(numVal!) ? undefined : Math.round(numVal!);
        else if (field === 'price') item.price = isNaN(numVal!) ? undefined : numVal!;
        else if (field === 'status') item.status = strVal ? normalizeStatus(strVal) : undefined;
        else if (field === 'floor') item.floor = strVal ? strVal.toUpperCase().trim() : undefined;
      });

      if (hasValue) {
        apartments.push(item);
        mappedRowNumbers.push(rowNumbers[rowIndex] ?? rowIndex + 2);
      }
    });

    return { apartments, mappedRowNumbers };
  };

  const handleTest = async () => {
    if (!programId) {
      toast.error('Sélectionne un programme avant de tester.');
      return;
    }
    if (!headers.length || !rows.length) {
      toast.error('Sélectionne un fichier avant de tester.');
      return;
    }
    if (requiredMissing.length) {
      toast.error('Mappe les champs obligatoires avant de tester.');
      return;
    }

    const { apartments, mappedRowNumbers } = buildPayload();
    if (!apartments.length) {
      toast.error('Aucune donnée à tester.');
      return;
    }

    setIsTesting(true);
    try {
      const result = await validateApartmentImport(programId, apartments, updateDuplicates);
      const mappedErrors = result.errors.map((e) => ({
        ...e,
        rowIndex: mappedRowNumbers[e.rowIndex - 1] ?? e.rowIndex,
      }));
      setValidationErrors(mappedErrors);
      setTestPassed(result.valid);
      if (result.valid) {
        toast.success('Test réussi. Tu peux importer.');
      } else {
        toast.error('Des erreurs ont été détectées.');
        setTimeout(() => {
          errorsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 50);
      }
    } catch (error: unknown) {
      toast.error((error as { message?: string })?.message || 'Erreur lors du test.');
    } finally {
      setIsTesting(false);
    }
  };

  const handleImport = async () => {
    if (!programId) return;
    const { apartments } = buildPayload();
    if (!apartments.length) {
      toast.error('Aucune donnée à importer.');
      return;
    }
    if (!testPassed) {
      toast.error("Lance un test avant d'importer.");
      return;
    }

    setIsImporting(true);
    try {
      await importApartments(programId, apartments, updateDuplicates);
      toast.success('Import terminé avec succès.');
      await queryClient.invalidateQueries({ queryKey: ['apartments'], refetchType: 'all' });
      onOpenChange(false);
      resetState();
    } catch (error: unknown) {
      toast.error((error as { message?: string })?.message || "Erreur lors de l'import.");
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Importer des appartements</DialogTitle>
          <DialogDescription>
            Sélectionnez un programme et importez un fichier avec vos appartements.
          </DialogDescription>
        </DialogHeader>

        <div ref={scrollContainerRef} className="space-y-6 overflow-y-auto flex-1 pr-1">
          {/* Program selector */}
          <div className="space-y-1">
            <label className="text-sm font-medium">Programme *</label>
            <Popover open={openProgram} onOpenChange={setOpenProgram} modal>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  role="combobox"
                  aria-expanded={openProgram}
                  className="w-full justify-between"
                >
                  {selectedProgramName ?? 'Sélectionnez un programme...'}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0 w-[--radix-popover-trigger-width]">
                <Command shouldFilter={false}>
                  <CommandInput
                    value={programSearch}
                    placeholder="Rechercher un programme..."
                    onValueChange={(v) => {
                      setProgramSearch(v);
                      setSearch(v || undefined);
                    }}
                  />
                  <ScrollArea className="h-60">
                    <CommandList>
                      <CommandEmpty>Aucun programme trouvé.</CommandEmpty>
                      <CommandGroup>
                        {programs.map((program) => (
                          <CommandItem
                            key={program.id}
                            value={String(program.id)}
                            onSelect={() => {
                              if (program.id) {
                                setProgramId(program.id);
                                setOpenProgram(false);
                                setTestPassed(false);
                                setValidationErrors([]);
                              }
                            }}
                          >
                            <Check
                              className={cn(
                                'mr-2 h-4 w-4',
                                programId === program.id ? 'opacity-100' : 'opacity-0',
                              )}
                            />
                            {program.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </ScrollArea>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {/* File picker */}
          <div className="rounded-lg border border-dark-border bg-dark-bg/50 p-4">
            <div className="flex items-center gap-3 text-sm text-dark-text-primary">
              <FaFileExcel className="text-green-400" />
              <span>{fileName ?? 'Choisir un fichier (.xlsx, .xls, .csv)'}</span>
              <Button
                type="button"
                variant="outline"
                className="ml-auto"
                onClick={() => fileInputRef.current?.click()}
              >
                Parcourir
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Sélectionner un fichier"
              />
            </div>
            <a
              href="/apartments-import-sample.xlsx"
              download
              className="mt-2 inline-block text-xs text-blue-400 underline hover:text-blue-300"
            >
              Télécharger un fichier exemple
            </a>
          </div>

          {/* Column mapping */}
          {headers.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Mapping des colonnes</h3>
              <div className="rounded-lg border border-dark-border bg-dark-bg/40">
                <div className="grid grid-cols-[1fr_220px] items-center gap-3 border-b border-dark-border px-4 py-2 text-xs font-semibold uppercase tracking-wider text-dark-text-secondary">
                  <span>Colonne Excel</span>
                  <span>Champ appartement</span>
                </div>
                <div className="divide-y divide-dark-border">
                  {headers.map((header, index) => (
                    <div
                      key={`${header}-${index}`}
                      className="grid grid-cols-[1fr_220px] items-center gap-3 px-4 py-2"
                    >
                      <span className="text-sm">{header || `Colonne ${index + 1}`}</span>
                      <Select
                        value={mapping[index] ?? 'ignore'}
                        onValueChange={(v) => handleMappingChange(index, v as FieldKey)}
                      >
                        <SelectTrigger className="h-9 w-full bg-dark-bg">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent className="bg-dark-bg border-dark-border">
                          {FIELD_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                              {option.required && ' *'}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>
              </div>
              {requiredMissing.length > 0 && (
                <p className="text-xs text-red-400">
                  Champs obligatoires manquants :{' '}
                  {requiredMissing
                    .map((f) => (f === 'ref' ? 'Référence' : 'Typologie'))
                    .join(', ')}
                  .
                </p>
              )}
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={updateDuplicates}
                  onCheckedChange={(v) => setUpdateDuplicates(Boolean(v))}
                />
                <span className="text-xs text-dark-text-secondary">
                  Mettre à jour les doublons (bulk update)
                </span>
              </div>
            </div>
          )}

          {/* Validation errors */}
          {validationErrors.length > 0 && (
            <div ref={errorsRef} className="rounded-lg border border-red-500/40 bg-red-500/10 p-4">
              <h4 className="text-sm font-semibold text-red-300">Erreurs détectées</h4>
              <ul className="mt-2 space-y-1 text-xs text-red-200">
                {validationErrors.map((error) => (
                  <li key={`${error.rowIndex}-${error.errors.join('-')}`}>
                    Ligne {error.rowIndex} : {error.errors.join(' / ')}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              resetState();
              onOpenChange(false);
            }}
          >
            Fermer
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleTest}
            disabled={isTesting || !headers.length || !programId}
          >
            {isTesting ? 'Test en cours...' : 'Tester'}
          </Button>
          <Button type="button" onClick={handleImport} disabled={isImporting || !testPassed}>
            {isImporting ? 'Import en cours...' : 'Importer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
