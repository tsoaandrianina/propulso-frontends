import { useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';
import { FaFileExcel } from 'react-icons/fa6';
import {
  importCustomers,
  validateCustomerImport,
} from '../services';
import type {
  CustomerImportItemRequest,
  CustomerImportValidationError,
} from '../schemas';

type FieldKey = 'ignore' | 'firstName' | 'lastName' | 'email' | 'phone';

const FIELD_OPTIONS: { value: FieldKey; label: string; keywords: string[] }[] = [
  { value: 'ignore', label: 'Ignorer', keywords: [] },
  {
    value: 'firstName',
    label: 'Prénom',
    keywords: ['prenom', 'prénom', 'first name', 'firstname', 'given name'],
  },
  {
    value: 'lastName',
    label: 'Nom',
    keywords: ['nom', 'last name', 'lastname', 'surname', 'family name'],
  },
  {
    value: 'email',
    label: 'Email',
    keywords: ['email', 'e-mail', 'mail', 'courriel'],
  },
  {
    value: 'phone',
    label: 'Téléphone',
    keywords: ['phone', 'telephone', 'téléphone', 'tel', 'mobile'],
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

const autoMapHeaders = (headers: string[]) => {
  const used = new Set<FieldKey>();
  return headers.map((header) => {
    const normalized = normalizeHeader(header);
    const match = FIELD_OPTIONS.find((option) => {
      if (option.value === 'ignore' || used.has(option.value)) {
        return false;
      }
      return option.keywords.some((keyword) =>
        normalized.includes(normalizeHeader(keyword)),
      );
    });
    const field = match?.value ?? 'ignore';
    if (field !== 'ignore') {
      used.add(field);
    }
    return field;
  });
};

interface ClientsImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ClientsImportDialog({
  open,
  onOpenChange,
}: ClientsImportDialogProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Array<Array<string | number | null>>>([]);
  const [rowNumbers, setRowNumbers] = useState<number[]>([]);
  const [mapping, setMapping] = useState<FieldKey[]>([]);
  const [updateDuplicates, setUpdateDuplicates] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    CustomerImportValidationError[]
  >([]);
  const [testPassed, setTestPassed] = useState(false);

  const requiredMissing = useMemo(() => {
    const required: FieldKey[] = ['firstName', 'email'];
    return required.filter((field) => !mapping.includes(field));
  }, [mapping]);

  const resetState = () => {
    setFileName(null);
    setHeaders([]);
    setRows([]);
    setRowNumbers([]);
    setMapping([]);
    setValidationErrors([]);
    setTestPassed(false);
  };

  useEffect(() => {
    if (!open) {
      resetState();
    }
  }, [open]);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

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
        toast.error('Le fichier doit contenir une ligne d’en-têtes et des données.');
        return;
      }

      const headerRow = content[0].map((cell) =>
        cell == null ? '' : String(cell),
      );
      const dataRows = content.slice(1).filter((row) =>
        row.some((cell) => cell != null && String(cell).trim() !== ''),
      );
      const dataRowNumbers = content
        .slice(1)
        .map((_row, index) => index + 2)
        .filter((_, index) =>
          content
            .slice(1)
            [index].some(
              (cell) => cell != null && String(cell).trim() !== '',
            ),
        );

      setFileName(file.name);
      setHeaders(headerRow);
      setRows(dataRows);
      setRowNumbers(dataRowNumbers);
      setMapping(autoMapHeaders(headerRow));
      setValidationErrors([]);
      setTestPassed(false);
    } catch (_error) {
      toast.error('Impossible de lire le fichier.');
    }
  };

  const handleMappingChange = (index: number, value: FieldKey) => {
    setMapping((current) => {
      const next = [...current];
      if (value !== 'ignore') {
        const existingIndex = next.findIndex(
          (field, idx) => field === value && idx !== index,
        );
        if (existingIndex !== -1) {
          next[existingIndex] = 'ignore';
        }
      }
      next[index] = value;
      return next;
    });
    setValidationErrors([]);
    setTestPassed(false);
  };

  const buildPayload = () => {
    const customers: CustomerImportItemRequest[] = [];
    const mappedRowNumbers: number[] = [];

    rows.forEach((row, rowIndex) => {
      const item: CustomerImportItemRequest = {};
      let hasValue = false;
      mapping.forEach((field, colIndex) => {
        if (field === 'ignore') return;
        const raw = row[colIndex];
        const value = raw == null ? null : String(raw).trim();
        if (value) {
          hasValue = true;
        }
        if (field === 'firstName') item.firstName = value;
        if (field === 'lastName') item.lastName = value;
        if (field === 'email') item.email = value;
        if (field === 'phone') item.phone = value;
      });
      if (hasValue) {
        customers.push(item);
        mappedRowNumbers.push(rowNumbers[rowIndex] ?? rowIndex + 2);
      }
    });

    return { customers, mappedRowNumbers };
  };

  const handleTest = async () => {
    if (!headers.length || !rows.length) {
      toast.error('Sélectionne un fichier avant de tester.');
      return;
    }
    if (requiredMissing.length) {
      toast.error('Mappe les champs obligatoires avant de tester.');
      return;
    }

    const { customers, mappedRowNumbers } = buildPayload();
    if (!customers.length) {
      toast.error('Aucune donnée à tester.');
      return;
    }

    setIsTesting(true);
    try {
      const result = await validateCustomerImport({
        customers,
        updateDuplicates,
      });
      const mappedErrors = result.errors.map((error) => ({
        ...error,
        rowIndex: mappedRowNumbers[error.rowIndex - 1] ?? error.rowIndex,
      }));
      setValidationErrors(mappedErrors);
      setTestPassed(result.valid);
      if (result.valid) {
        toast.success('Test réussi. Tu peux importer.');
      } else {
        toast.error('Des erreurs ont été détectées.');
      }
    } catch (error: unknown) {
      toast.error((error as { message?: string })?.message || 'Erreur lors du test.');
    } finally {
      setIsTesting(false);
    }
  };

  const handleImport = async () => {
    const { customers } = buildPayload();
    if (!customers.length) {
      toast.error('Aucune donnée à importer.');
      return;
    }
    if (!testPassed) {
      toast.error('Lance un test avant d’importer.');
      return;
    }

    setIsImporting(true);
    try {
      await importCustomers({ customers, updateDuplicates });
      toast.success('Import terminé avec succès.');
      await queryClient.invalidateQueries({
        queryKey: ['customers'],
        refetchType: 'all',
      });
      onOpenChange(false);
      resetState();
    } catch (error: unknown) {
      toast.error((error as { message?: string })?.message || 'Erreur lors de l’import.');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Importer des clients</DialogTitle>
          <DialogDescription>
            Importer un fichier et associer chaque colonne aux champs du
            client.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="rounded-lg border border-dark-border bg-dark-bg/50 p-4">
            <div className="flex items-center gap-3 text-sm text-dark-text-primary">
              <FaFileExcel className="text-green-400" />
              <span>
                {fileName
                  ? fileName
                  : 'Choisir un fichier (.xlsx, .xls, .csv)'}
              </span>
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
                aria-label="Select an excel file to import"
              />
            </div>
            <a
              href="/clients-import-sample.xlsx"
              download
              className="mt-2 inline-block text-xs text-blue-400 underline hover:text-blue-300"
            >
              Télécharger un fichier exemple
            </a>
          </div>

          {headers.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-dark-text-primary">
                Mapping des colonnes
              </h3>
              <div className="rounded-lg border border-dark-border bg-dark-bg/40">
                <div className="grid grid-cols-[1fr_220px] items-center gap-3 border-b border-dark-border px-4 py-2 text-xs font-semibold uppercase tracking-wider text-dark-text-secondary">
                  <span>Colonne Excel</span>
                  <span>Champ client</span>
                </div>
                <div className="divide-y divide-dark-border">
                  {headers.map((header, index) => (
                    <div
                      key={`${header}-${index}`}
                      className="grid grid-cols-[1fr_220px] items-center gap-3 px-4 py-2"
                    >
                      <div className="text-sm text-dark-text-primary">
                        {header || `Colonne ${index + 1}`}
                      </div>
                      <Select
                        value={mapping[index] ?? 'ignore'}
                        onValueChange={(value) =>
                          handleMappingChange(index, value as FieldKey)
                        }
                      >
                        <SelectTrigger className="h-9 w-full bg-dark-bg">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent className="bg-dark-bg border-dark-border">
                          {FIELD_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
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
                    .map((field) =>
                      field === 'firstName' ? 'Prénom' : 'Email',
                    )
                    .join(', ')}
                  .
                </p>
              )}
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={updateDuplicates}
                  onCheckedChange={(value) =>
                    setUpdateDuplicates(Boolean(value))
                  }
                />
                <span className="text-xs text-dark-text-secondary">
                  Mettre à jour les doublons (bulk update)
                </span>
              </div>
            </div>
          )}

          {validationErrors.length > 0 && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-4">
              <h4 className="text-sm font-semibold text-red-300">
                Erreurs détectées
              </h4>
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
            disabled={isTesting || !headers.length}
          >
            {isTesting ? 'Test en cours...' : 'Tester'}
          </Button>
          <Button
            type="button"
            onClick={handleImport}
            disabled={isImporting || !testPassed}
          >
            {isImporting ? 'Import en cours...' : 'Importer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
