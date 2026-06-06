'use client';

import { useSaveProgram } from '@/hooks/api/mutation/use-program';
import { handleAxiosFormError } from '@/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { IconLoader2 } from '@tabler/icons-react';
import { Button } from '@workspace/ui/components/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@workspace/ui/components/form';
import { Input } from '@workspace/ui/components/input';
import { Textarea } from '@workspace/ui/components/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@workspace/ui/components/popover';
import { Calendar } from '@workspace/ui/components/calendar';
import { CalendarIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { type FieldErrors, useForm } from 'react-hook-form';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { programSchemaForm, type Program, type ProgramForm } from '../schemas';
import { ensureSlug } from '../utils/slug';
import LeafletLocationSearch from './leaflet-location-search';
import {
  addYears,
  endOfYear,
  format,
  isBefore,
  startOfDay,
} from 'date-fns';
import { fr } from 'date-fns/locale';

interface Props {
  currentRow?: ProgramForm;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (program?: Program) => void;
}

export function ProgramsActionDialog({
  currentRow,
  open,
  onOpenChange,
  onSuccess,
}: Props) {
  const [deliveryOpen, setDeliveryOpen] = useState(false);
  const initialNameRef = useRef(currentRow?.name ?? '');
  const formContainerRef = useRef<HTMLDivElement>(null);
  const saveProgram = useSaveProgram({ id: currentRow?.id });
  const navigate = useNavigate();

  const isEdit = !!currentRow;

  useEffect(() => {
    initialNameRef.current = currentRow?.name ?? '';
  }, [currentRow?.name]);

  const form = useForm<ProgramForm>({
    resolver: zodResolver(programSchemaForm),
    defaultValues: isEdit
      ? {
          ...currentRow,
          isEdit,
        }
      : {
          name: '',
          slug: '',
          description: '',
          panorama: undefined,
          video: undefined,
          brochure: undefined,
          city: undefined,
          country: undefined,
          latitude: undefined,
          longitude: undefined,
          delivery: undefined,
          status: 'PRE_LAUNCH',
          constructionPhase: 'PERMIT',
          coverImage: undefined,
          isEdit,
        },
  });

  // Watch the name field to auto-generate slug
  const nameValue = form.watch('name');
  const latitudeValue = form.watch('latitude');
  const longitudeValue = form.watch('longitude');

  // Auto-generate slug from name when name changes
  useEffect(() => {
    if (!nameValue) {
      form.setValue('slug', '', { shouldValidate: false });
      return;
    }

    const shouldRegenerate =
      !isEdit || nameValue !== initialNameRef.current;
    if (shouldRegenerate) {
      form.setValue('slug', ensureSlug(nameValue), {
        shouldValidate: false,
      });
    }
  }, [nameValue, form, isEdit]);

  const scrollToFirstError = (errors: FieldErrors<ProgramForm>) => {
    const firstError = Object.keys(errors)[0];
    if (!firstError) return;
    form.setFocus(firstError as keyof ProgramForm);

    requestAnimationFrame(() => {
      const container = formContainerRef.current;
      if (!container) return;
      const target = container.querySelector<HTMLElement>(`[name="${firstError}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  };

  const onSubmit = (values: ProgramForm) => {
    saveProgram.mutate(values, {
      onSuccess: (savedProgram) => {
        form.reset();
        onOpenChange(false);
        onSuccess?.(savedProgram);
        if (!isEdit && savedProgram?.id) {
          void navigate({ to: `/programs/${savedProgram.id}` });
        }

        toast.success(
          <div className="flex items-center gap-2">
            <span>Programme {isEdit ? 'modifié' : 'créé'} avec succès !</span>
          </div>,
        );
      },
      onError: (error: Error) => {
        handleAxiosFormError(error, form);
        scrollToFirstError(form.formState.errors);
      },
    });
  };

  const onInvalid = (errors: FieldErrors<ProgramForm>) => {
    scrollToFirstError(errors);
  };

  const handleCancel = () => {
    form.reset();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        onOpenChange(state);
      }}
    >
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader className="text-left">
          <DialogTitle>
            {isEdit ? 'Modifier le programme' : 'Ajouter un nouveau programme'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Modifiez les informations du programme ici.'
              : 'Créez un nouveau programme ici.'}{' '}
            Cliquez sur enregistrer quand vous avez terminé.
          </DialogDescription>
        </DialogHeader>
        <div
          ref={formContainerRef}
          className="-mr-4 max-h-[700px] w-full overflow-y-auto scrollbar-thin py-1 pr-4"
        >
          <Form {...form}>
            <form
              id="program-form"
              onSubmit={form.handleSubmit(onSubmit, onInvalid)}
              className="space-y-4 p-0.5"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1">
                    <FormLabel className="col-span-2 text-right">Nom</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nom du programme"
                        className="col-span-4"
                        autoComplete="off"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="col-span-4 col-start-3 text-sm" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-6 items-start space-y-0 gap-x-4 gap-y-1">
                    <FormLabel className="col-span-2 pt-2 text-right">
                      Description
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Description du programme (optionnel)"
                        className="col-span-4 min-h-[120px]"
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage className="col-span-4 col-start-3 text-sm" />
                  </FormItem>
                )}
              />

              {isEdit && (
                <FormField
                  control={form.control}
                  name="panorama"
                  render={({ field }) => (
                    <FormItem className="grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1">
                      <FormLabel className="col-span-2 text-right">
                        Lien panorama
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://..."
                          className="col-span-4"
                          autoComplete="off"
                          {...field}
                          value={field.value ?? ''}
                        />
                      </FormControl>
                      <FormMessage className="col-span-4 col-start-3 text-sm" />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="delivery"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1">
                    <FormLabel className="col-span-2 text-right">
                      Livraison
                    </FormLabel>
                    <FormControl>
                      <Popover open={deliveryOpen} onOpenChange={setDeliveryOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            data-empty={!field.value}
                            className="col-span-4 w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? (
                              format(field.value, 'dd MMMM yyyy', { locale: fr })
                            ) : (
                              <span>Sélectionner la date de livraison</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            locale={fr}
                            selected={field.value}
                            captionLayout="dropdown"
                            disabled={(date) =>
                              isBefore(startOfDay(date), startOfDay(new Date()))
                            }
                            startMonth={new Date()}
                            endMonth={endOfYear(addYears(new Date(), 10))}
                            onSelect={(date) => {
                              if (!date) {
                                field.onChange(undefined);
                                return;
                              }
                              field.onChange(date);
                            }}
                          />
                          <div className="p-3 pt-0 flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              className="flex-1"
                              onClick={() => setDeliveryOpen(false)}
                            >
                              Fermer
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              className="flex-1"
                              onClick={() => {
                                field.onChange(undefined);
                                setDeliveryOpen(false);
                              }}
                            >
                              Effacer
                            </Button>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </FormControl>
                    <FormMessage className="col-span-4 col-start-3 text-sm" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1">
                    <FormLabel className="col-span-2 text-right">
                      Statut
                    </FormLabel>
                    <FormControl>
                      <select
                        className="col-span-4 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        name={field.name}
                        ref={field.ref}
                        value={field.value ?? ''}
                        aria-label="Statut"
                        onChange={(event) =>
                          field.onChange(
                            event.target.value === ''
                              ? undefined
                              : event.target.value,
                          )
                        }
                      >
                        <option value="">Sélectionner un statut</option>
                        <option value="PRE_LAUNCH">Pré-lancement</option>
                        <option value="MARKETING">Commercialisation</option>
                        <option value="UNDER_CONSTRUCTION">
                          En construction
                        </option>
                      </select>
                    </FormControl>
                    <FormMessage className="col-span-4 col-start-3 text-sm" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="constructionPhase"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1">
                    <FormLabel className="col-span-2 text-right">
                      Phase
                    </FormLabel>
                    <FormControl>
                      <select
                        className="col-span-4 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        name={field.name}
                        ref={field.ref}
                        value={field.value ?? ''}
                        aria-label="Phase"
                        onChange={(event) =>
                          field.onChange(
                            event.target.value === ''
                              ? undefined
                              : event.target.value,
                          )
                        }
                      >
                        <option value="">Sélectionner une phase</option>
                        <option value="PERMIT">Permis</option>
                        <option value="FOUNDATIONS">Fondations</option>
                        <option value="STRUCTURE">Structure</option>
                        <option value="FINISHING">Finitions</option>
                        <option value="DELIVERY">Livraison</option>
                      </select>
                    </FormControl>
                    <FormMessage className="col-span-4 col-start-3 text-sm" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-6 items-start space-y-0 gap-x-4 gap-y-1">
                <FormLabel className="col-span-2 text-right pt-4">
                  Rechercher une adresse
                </FormLabel>
                <div className="col-span-4">
                  <LeafletLocationSearch
                    value={{
                      latitude: latitudeValue ?? undefined,
                      longitude: longitudeValue ?? undefined,
                    }}
                    onChange={({ latitude, longitude, city, country }) => {
                      form.setValue('latitude', latitude, { shouldValidate: true });
                      form.setValue('longitude', longitude, { shouldValidate: true });
                      form.setValue('city', city ?? undefined);
                      form.setValue('country', country ?? undefined);
                    }}
                    onClear={() => {
                      form.setValue('latitude', undefined, {
                        shouldValidate: true,
                      });
                      form.setValue('longitude', undefined, {
                        shouldValidate: true,
                      });
                      form.setValue('city', undefined);
                      form.setValue('country', undefined);
                    }}
                    placeholder="Rechercher une adresse"
                  />
                  <input type="hidden" {...form.register('latitude')} />
                  <input type="hidden" {...form.register('longitude')} />
                  <input type="hidden" {...form.register('city')} />
                  <input type="hidden" {...form.register('country')} />
                </div>
                <div className="col-span-4 col-start-3 text-sm text-destructive">
                  {form.formState.errors.latitude?.message ||
                    form.formState.errors.longitude?.message}
                </div>
              </div>

            </form>
          </Form>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" onClick={handleCancel}>
              Annuler
            </Button>
          </DialogClose>
          <Button
            type="submit"
            form="program-form"
            disabled={saveProgram.isPending}
            className="bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          >
            {saveProgram.isPending && (
              <IconLoader2 className="animate-spin mr-2 h-4 w-4 text-white" />
            )}
            {saveProgram.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
