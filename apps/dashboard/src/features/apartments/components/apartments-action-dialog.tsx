'use client';

import { useSaveApartment } from '@/hooks/api/mutation/use-apartment';
import { useInfiniteFloorsQuery } from '@/hooks/api/query/use-floors';
import { useInfiniteProgramsQuery } from '@/hooks/api/query/use-programs';
import { handleAxiosFormError } from '@/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { IconCube, IconLoader2, IconPdf, IconPhoto } from '@tabler/icons-react';
import { Button } from '@workspace/ui/components/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@workspace/ui/components/command';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import FileDropZone from '@workspace/ui/components/FileDropZone';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@workspace/ui/components/form';
import { Input } from '@workspace/ui/components/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@workspace/ui/components/popover';
import { ScrollArea } from '@workspace/ui/components/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';
import { cn } from '@workspace/ui/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useInView } from 'react-intersection-observer';
import { toast } from 'sonner';
import { useDebounce } from 'use-debounce';
import { ORIENTATION_LABELS } from '../constants/orientation';
import {
  apartmentFormSchema,
  type Apartment,
  type ApartmentForm,
} from '../schemas';

// Constants
const STATUS_OPTIONS = [
  { label: 'Libre', value: 'AVAILABLE' },
  { label: 'Optionné', value: 'OPTIONED' },
  { label: 'Réservé', value: 'RESERVED' },
  { label: 'Acté', value: 'SIGNED' },
  { label: 'Livré', value: 'DELIVERED' },
] as const;

const STATUS_UNAVAILABLE = { label: 'Indisponible', value: 'UNAVAILABLE' } as const;

const STATUS_COLOR_CLASSES: Record<string, string> = {
  AVAILABLE: 'text-green-500',
  OPTIONED: 'text-amber-500',
  RESERVED: 'text-red-500',
  SIGNED: 'text-purple-500',
  DELIVERED: 'text-blue-500',
  UNAVAILABLE: 'text-gray-500',
};

const TYPOLOGY_OPTIONS = [
  { label: 'Studio', value: 'Studio' },
  { label: 'T1', value: 'T1' },
  { label: 'T2', value: 'T2' },
  { label: 'T3', value: 'T3' },
  { label: 'T4', value: 'T4' },
  { label: 'T5+', value: 'T5+' },
  { label: 'Duplex', value: 'Duplex' },
  { label: 'Penthouse', value: 'Penthouse' },
] as const;

const PAGE_SIZE = 10;
const DEBOUNCE_DELAY = 300;

// Helper functions
const getDefaultFormValues = (
  currentRow: Apartment | null,
): Partial<ApartmentForm> => {
  if (currentRow) {
    return {
      ref: currentRow.ref,
      typology: currentRow.typology,
      building: (currentRow as Apartment & { building?: string | null }).building || undefined,
      livingArea: currentRow.livingArea,
      outdoorArea: currentRow.outdoorArea,
      orientation: currentRow.orientation,
      numberOfParkings: currentRow.numberOfParkings,
      price: currentRow.price,
      status: currentRow.status,
      floorPlans: currentRow.floorPlans,
      renders: currentRow.renders,
      floorPlanPdf: currentRow.floorPlanPdf,
      programId: currentRow.program.id!,
      floorId: currentRow.floor.id!,
      virtualTour: currentRow.virtualTour,
      version: currentRow.version ?? undefined,
    };
  }

  return {
    ref: '',
    typology: '',
    building: undefined,
    livingArea: undefined,
    outdoorArea: undefined,
    orientation: undefined,
    numberOfParkings: undefined,
    price: undefined,
    status: 'AVAILABLE',
    floorPlans: [],
    floorPlanPdf: undefined,
    renders: [],
    floorId: undefined,
    programId: undefined,
    virtualTour: undefined,
  };
};

const convertToFormData = (apartmentForm: ApartmentForm): FormData => {
  const formData = new FormData();

  // Required fields
  formData.append('programId', apartmentForm.programId.toString());
  formData.append('ref', apartmentForm.ref);
  formData.append('typology', apartmentForm.typology);
  if (apartmentForm.building != null && apartmentForm.building !== '') {
    formData.append('building', apartmentForm.building);
  }
  formData.append('livingArea', apartmentForm.livingArea.toString());
  if (apartmentForm.outdoorArea != null) {
    formData.append('outdoorArea', apartmentForm.outdoorArea.toString());
  }
  if (apartmentForm.orientation != null) {
    formData.append('orientation', apartmentForm.orientation);
  }
  if (apartmentForm.numberOfParkings != null) {
    formData.append('numberOfParkings', apartmentForm.numberOfParkings.toString());
  }
  formData.append('status', apartmentForm.status);
  formData.append('floorId', apartmentForm.floorId.toString());

  // Optional Virtual Tour
  if (
    apartmentForm.virtualTour !== undefined &&
    apartmentForm.virtualTour !== null
  ) {
    formData.append('virtualTour', apartmentForm.virtualTour);
  }

  // Optional price
  if (apartmentForm.price != null) {
    formData.append('price', apartmentForm.price.toString());
  }

  // File arrays
  apartmentForm.floorPlans?.forEach((floorPlan) => {
    if (floorPlan instanceof File) {
      formData.append('floorPlans', floorPlan);
    } else if (floorPlan && floorPlan.id != null) {
      formData.append('oldFloorPlans', floorPlan.id.toString());
    }
  });

  apartmentForm.renders?.forEach((render) => {
    if (render instanceof File) {
      formData.append('renders', render);
    } else if (render && render.id != null) {
      formData.append('oldRenders', render.id.toString());
    }
  });

  // Single file
  if (apartmentForm.floorPlanPdf instanceof File) {
    formData.append('floorPlanPdf', apartmentForm.floorPlanPdf);
  } else if (apartmentForm.floorPlanPdf && apartmentForm.floorPlanPdf.id) {
    formData.append(
      'oldFloorPlanPdf',
      apartmentForm.floorPlanPdf.id.toString(),
    );
  }

  // Optimistic lock version
  if (apartmentForm.version != null) {
    formData.append('version', apartmentForm.version.toString());
  }

  return formData;
};

// Types
interface Props {
  currentRow?: Apartment | null;
  currentApartment?: Apartment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Main component
export function ApartmentsActionDialog({
  currentRow,
  currentApartment,
  open,
  onOpenChange,
}: Props) {
  // State
  const [openProgram, setOpenProgram] = useState(false);
  const [openFloor, setOpenFloor] = useState(false);
  const [programSearchValue, setProgramSearchValue] = useState('');
  const [floorSearchValue, setFloorSearchValue] = useState('');

  // Refs
  const programScrollRef = useRef<HTMLDivElement>(null);
  const floorScrollRef = useRef<HTMLDivElement>(null);

  // Derived state
  const isEdit = !!currentRow;

  // Debounced search values
  const [debouncedProgramSearch] = useDebounce(
    programSearchValue,
    DEBOUNCE_DELAY,
  );
  const [debouncedFloorSearch] = useDebounce(floorSearchValue, DEBOUNCE_DELAY);

  // API hooks
  const {
    programs,
    setSearch: setProgramSearch,
    fetchNextPage: fetchNextProgramPage,
    hasNextPage: hasNextProgramPage,
    isFetching: isFetchingPrograms,
  } = useInfiniteProgramsQuery({ pageSize: PAGE_SIZE });

  const {
    floors,
    setSearch: setFloorSearch,
    fetchNextPage: fetchNextFloorPage,
    hasNextPage: hasNextFloorPage,
    isFetching: isFetchingFloors,
  } = useInfiniteFloorsQuery({ pageSize: PAGE_SIZE });

  const saveApartment = useSaveApartment({ id: currentRow?.id });

  // Form setup
  const defaultValues = useMemo(
    () => getDefaultFormValues(currentRow ?? null),
    [currentRow],
  );

  const form = useForm<ApartmentForm>({
    resolver: zodResolver(apartmentFormSchema),
    defaultValues,
  });

  // Form values
  const programId = form.watch('programId');
  const floorId = form.watch('floorId');
  const livingArea = form.watch('livingArea');
  const outdoorArea = form.watch('outdoorArea');
  
  // Calcul de la surface pondérée
  const weightedArea = useMemo(() => {
    if (!livingArea) return 0;
    const outdoor = outdoorArea || 0;
    return Math.round((livingArea + outdoor * 0.5) * 1.1);
  }, [livingArea, outdoorArea]);

  // Intersection observers for infinite scroll
  const [programInViewRef, programInView] = useInView({
    threshold: 0,
    root: programScrollRef.current,
    rootMargin: '100px',
  });

  const [floorInViewRef, floorInView] = useInView({
    threshold: 0,
    root: floorScrollRef.current,
    rootMargin: '100px',
  });

  // Callbacks
  const resetForm = useCallback(() => {
    form.reset();
    setProgramSearchValue('');
    setFloorSearchValue('');
    setProgramSearch(undefined);
    setFloorSearch(undefined);
    setOpenProgram(false);
    setOpenFloor(false);
  }, [form, setProgramSearch, setFloorSearch]);

  const onSubmit = useCallback(
    (values: ApartmentForm) => {
      const formData = convertToFormData(values);

      saveApartment.mutate(formData, {
        onSuccess: () => {
          resetForm();
          onOpenChange(false);
          toast.success(
            `Appartement ${isEdit ? 'modifié' : 'créé'} avec succès !`,
          );
        },
        onError: (error: Error) => {
          handleAxiosFormError(error, form);
        },
      });
    },
    [saveApartment, resetForm, onOpenChange, isEdit, form],
  );

  const handleDialogOpenChange = useCallback(
    (state: boolean) => {
      if (!state) {
        resetForm();
      }
      onOpenChange(state);
    },
    [resetForm, onOpenChange],
  );

  // Effects
  useEffect(() => {
    setProgramSearch(debouncedProgramSearch || undefined);
  }, [debouncedProgramSearch, setProgramSearch]);

  useEffect(() => {
    setFloorSearch(debouncedFloorSearch || undefined);
  }, [debouncedFloorSearch, setFloorSearch]);

  // Infinite scroll effects
  useEffect(() => {
    if (
      openProgram &&
      programInView &&
      !isFetchingPrograms &&
      hasNextProgramPage
    ) {
      fetchNextProgramPage();
    }
  }, [
    openProgram,
    programInView,
    isFetchingPrograms,
    hasNextProgramPage,
    fetchNextProgramPage,
  ]);

  useEffect(() => {
    if (openFloor && floorInView && !isFetchingFloors && hasNextFloorPage) {
      fetchNextFloorPage();
    }
  }, [
    openFloor,
    floorInView,
    isFetchingFloors,
    hasNextFloorPage,
    fetchNextFloorPage,
  ]);

  // Memoized values
  const selectedProgramName = useMemo(() => {
    if (!programId) return null;

    const program = programs.find((p) => p.id === programId);
    return (
      program?.name || currentApartment?.program.name || 'Programme introuvable'
    );
  }, [programId, programs, currentApartment?.program.name]);

  const selectedFloorName = useMemo(() => {
    if (!floorId) return null;

    const floor = floors.find((f) => f.id === floorId);
    return floor?.name || currentApartment?.floor.name || 'Etage introuvable';
  }, [floorId, floors, currentApartment?.floor.name]);

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh]">
        <DialogHeader className="text-left">
          <DialogTitle>
            {isEdit
              ? "Modifier l'appartement"
              : 'Ajouter un nouvel appartement'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Modifiez les informations de l'appartement ici."
              : 'Créez un nouvel appartement ici.'}{' '}
            Cliquez sur enregistrer quand vous avez terminé.
          </DialogDescription>
        </DialogHeader>

        <div className="-mr-4 max-h-[calc(90vh-180px)] w-full overflow-y-auto py-1 pr-4">
          <Form {...form}>
            <form
              id="apartment-form"
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-6 p-0.5"
            >
              {/* Section 1: Identité et Localisation */}
              <div className="space-y-4">
                <div className="text-lg font-bold border-b pb-2">Identité et Localisation</div>
                
                <div className="grid grid-cols-2 gap-4">
                  {/* Programme */}
                  <FormField
                    control={form.control}
                    name="programId"
                    render={({ field }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Programme</FormLabel>
                        <FormControl>
                          <Popover
                            open={openProgram}
                            onOpenChange={setOpenProgram}
                            modal
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={openProgram}
                                className="w-full justify-between"
                              >
                                {selectedProgramName ||
                                  'Sélectionnez un programme...'}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="p-0">
                              <Command shouldFilter={false}>
                                <CommandInput
                                  value={programSearchValue}
                                  placeholder="Rechercher un programme..."
                                  onValueChange={setProgramSearchValue}
                                />
                                <ScrollArea className="h-80" ref={programScrollRef}>
                                  <CommandList>
                                    <CommandEmpty>
                                      {isFetchingPrograms
                                        ? 'Recherche en cours...'
                                        : 'Aucun programme trouvé.'}
                                    </CommandEmpty>
                                    <CommandGroup>
                                      {programs.map((program) => (
                                        <CommandItem
                                          key={program.id}
                                          value={String(program.id)}
                                          onSelect={() => {
                                            if (program.id) {
                                              field.onChange(program.id);
                                              setOpenProgram(false);
                                            }
                                          }}
                                        >
                                          <Check
                                            className={cn(
                                              'mr-2 h-4 w-4',
                                              field.value === program.id
                                                ? 'opacity-100'
                                                : 'opacity-0',
                                            )}
                                          />
                                          {program.name}
                                        </CommandItem>
                                      ))}
                                      {hasNextProgramPage && (
                                        <div
                                          ref={programInViewRef}
                                          className="h-1"
                                        />
                                      )}
                                    </CommandGroup>
                                  </CommandList>
                                </ScrollArea>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </FormControl>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Bâtiment */}
                  <FormField
                    control={form.control}
                    name="building"
                    render={({ field }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Bâtiment</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Ex: Bat A"
                            autoComplete="off"
                            {...field}
                            value={field.value || ''}
                          />
                        </FormControl>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Référence */}
                  <FormField
                    control={form.control}
                    name="ref"
                    render={({ field }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Référence</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Réf. de l'apartment"
                            autoComplete="off"
                            {...field}
                          />
                        </FormControl>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Étage */}
                  <FormField
                    control={form.control}
                    name="floorId"
                    render={({ field }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Étage</FormLabel>
                        <FormControl>
                          <Popover
                            open={openFloor}
                            onOpenChange={setOpenFloor}
                            modal
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={openFloor}
                                className="w-full justify-between"
                              >
                                {selectedFloorName || 'Sélectionnez un étage...'}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="p-0">
                              <Command shouldFilter={false}>
                                <CommandInput
                                  value={floorSearchValue}
                                  placeholder="Rechercher un étage..."
                                  onValueChange={setFloorSearchValue}
                                />
                                <ScrollArea className="h-40" ref={floorScrollRef}>
                                  <CommandList>
                                    <CommandEmpty>
                                      {isFetchingFloors
                                        ? 'Recherche en cours...'
                                        : 'Aucun étage trouvé.'}
                                    </CommandEmpty>
                                    <CommandGroup>
                                      {floors.map((floor) => (
                                        <CommandItem
                                          key={floor.id}
                                          value={String(floor.id)}
                                          onSelect={() => {
                                            if (floor.id) {
                                              field.onChange(floor.id);
                                              setOpenFloor(false);
                                            }
                                          }}
                                        >
                                          <Check
                                            className={cn(
                                              'mr-2 h-4 w-4',
                                              field.value === floor.id
                                                ? 'opacity-100'
                                                : 'opacity-0',
                                            )}
                                          />
                                          {floor.name}
                                        </CommandItem>
                                      ))}
                                      {hasNextFloorPage && (
                                        <div ref={floorInViewRef} className="h-1" />
                                      )}
                                    </CommandGroup>
                                  </CommandList>
                                </ScrollArea>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </FormControl>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Typologie */}
                  <FormField
                    control={form.control}
                    name="typology"
                    render={({ field }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Typologie</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value || undefined}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Sélectionnez une typologie" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {TYPOLOGY_OPTIONS.map((typology) => (
                              <SelectItem key={typology.value} value={typology.value}>
                                {typology.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Orientation */}
                  <FormField
                    control={form.control}
                    name="orientation"
                    render={({ field }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Orientation</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value || undefined}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Sélectionnez une orientation" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.entries(ORIENTATION_LABELS).map(([value, label]) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Section 2: Métriques et Prix */}
              <div className="space-y-4">
                <div className="text-lg font-bold border-b pb-2">Métriques et Prix</div>
                
                <div className="grid grid-cols-2 gap-4">
                  {/* Surface Habitable */}
                  <FormField
                    control={form.control}
                    name="livingArea"
                    render={({ field: { value, onChange } }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Surf. Habitable (m²)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Surface habitable en m²"
                            value={value || ''}
                            onChange={(e) =>
                              onChange(parseFloat(e.target.value) || 0)
                            }
                          />
                        </FormControl>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Surface Extérieure */}
                  <FormField
                    control={form.control}
                    name="outdoorArea"
                    render={({ field: { value, onChange } }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Surf. Extérieure (m²)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Surface extérieure en m²"
                            value={value || ''}
                            onChange={(e) =>
                              onChange(parseFloat(e.target.value) || undefined)
                            }
                          />
                        </FormControl>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Calcul auto: Surface Pondérée */}
                  <div className="col-span-2">
                    <div className="bg-muted/50 rounded-lg p-3">
                      <div className="text-sm font-medium text-muted-foreground mb-1">
                        Calcul auto: Surface Pondérée estimée
                      </div>
                      <div className="text-lg font-bold">
                        {weightedArea} m²
                      </div>
                    </div>
                  </div>

                  {/* Prix */}
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Prix Catalogue (TTC)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Prix de l'apartment"
                            value={field.value || ''}
                            onChange={(e) =>
                              field.onChange(parseFloat(e.target.value) || 0)
                            }
                          />
                        </FormControl>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Statut */}
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Statut</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Sélectionnez un statut" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {STATUS_OPTIONS.map((status) => (
                              <SelectItem
                                key={status.value}
                                value={status.value}
                                className={STATUS_COLOR_CLASSES[status.value]}
                              >
                                {status.label}
                              </SelectItem>
                            ))}
                            <SelectSeparator />
                            <SelectItem
                              value={STATUS_UNAVAILABLE.value}
                              className={STATUS_COLOR_CLASSES[STATUS_UNAVAILABLE.value]}
                            >
                              {STATUS_UNAVAILABLE.label}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Nombre de parkings */}
                  <FormField
                    control={form.control}
                    name="numberOfParkings"
                    render={({ field: { value, onChange } }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Nombre de parkings</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            placeholder="Nombre de parkings"
                            value={value || ''}
                            onChange={(e) =>
                              onChange(parseInt(e.target.value, 10) || undefined)
                            }
                          />
                        </FormControl>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Section 3: Visuels et Médias */}
              <div className="space-y-4">
                <div className="text-lg font-bold border-b pb-2">Visuels et Médias</div>
                
                <div className="space-y-4">
                  {/* Visite virtuelle */}
                  <FormField
                    control={form.control}
                    name="virtualTour"
                    render={({ field }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Visite virtuelle</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Lien de la visite virtuelle"
                            value={field.value || ''}
                            onChange={(e) => field.onChange(e.target.value)}
                          />
                        </FormControl>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Plan 2D */}
                  <FormField
                    control={form.control}
                    name="floorPlans"
                    render={({ field: { onChange, value } }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Plan 2D</FormLabel>
                        <FormControl>
                          <FileDropZone
                            onFileSelect={onChange}
                            accept="image/*"
                            currentFile={value || null}
                            placeholder="Ajouter des images du plan 2D"
                            icon={
                              <IconPhoto className="h-5 w-5 text-muted-foreground" />
                            }
                            multiple
                          />
                        </FormControl>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Plan 3D */}
                  <FormField
                    control={form.control}
                    name="renders"
                    render={({ field: { onChange, value } }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Plan 3D</FormLabel>
                        <FormControl>
                          <FileDropZone
                            onFileSelect={onChange}
                            accept="image/*"
                            currentFile={value}
                            placeholder="Ajouter des images du plan 3D"
                            icon={
                              <IconCube className="h-5 w-5 text-muted-foreground" />
                            }
                            multiple
                          />
                        </FormControl>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Plans PDF */}
                  <FormField
                    control={form.control}
                    name="floorPlanPdf"
                    render={({ field: { onChange, value } }) => (
                      <FormItem className="grid-rows-[auto_auto_auto]">
                        <FormLabel>Plans PDF</FormLabel>
                        <FormControl>
                          <FileDropZone
                            onFileSelect={onChange}
                            accept=".pdf,application/pdf"
                            currentFile={value}
                            placeholder="Ajouter un fichier PDF des plans"
                            icon={
                              <IconPdf className="h-5 w-5 text-muted-foreground" />
                            }
                          />
                        </FormControl>
                        <div className="min-h-5">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </form>
          </Form>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" onClick={resetForm}>
              Annuler
            </Button>
          </DialogClose>
          <Button
            type="submit"
            form="apartment-form"
            disabled={saveApartment.isPending}
            className="bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          >
            {saveApartment.isPending && (
              <IconLoader2 className="animate-spin mr-2 h-4 w-4 text-white" />
            )}
            {saveApartment.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
