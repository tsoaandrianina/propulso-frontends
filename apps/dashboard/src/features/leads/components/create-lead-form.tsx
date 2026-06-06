'use client';

import { useCreateLead } from '@/hooks/api/mutation/use-create-lead';
import { useLeadSmartImport } from '@/hooks/api/mutation/use-lead-smart-import';
import { useTypologiesQuery } from '@/hooks/api/query/use-typologies';
import { useInfiniteCustomersQuery } from '@/hooks/api/query/use-customers';
import { fetchCustomers } from '@/features/clients/services';
import { zodResolver } from '@hookform/resolvers/zod';
import { IconLoader2 } from '@tabler/icons-react';
import { Button } from '@workspace/ui/components/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@workspace/ui/components/form';
import { Input } from '@workspace/ui/components/input';
import { MultiSelect } from '@workspace/ui/components/multi-select';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';
import { Textarea } from '@workspace/ui/components/textarea';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@workspace/ui/components/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@workspace/ui/components/command';
import { cn } from '@workspace/ui/lib/utils';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { useForm, type FieldErrors } from 'react-hook-form';
import { toast } from 'sonner';
import { useDebounce } from 'use-debounce';
import { Check, ChevronsUpDown } from 'lucide-react';
import {
  leadFormSchema,
  type LeadForm,
  type LeadResponse,
} from '../schemas';
import {
  buyerTypeOptions,
  statusOptions,
  sourceOptions,
} from '../constants/lead-form-options';
import type { LeadSmartImportResponse } from '../services';
import type { CustomerResponse } from '@/features/clients/schemas';
import { handleAxiosFormError } from '@/utils';

interface Props {
  open?: boolean;
  onSuccess?: (lead?: LeadResponse) => void;
  onCancel?: () => void;
  bodyClassName?: string;
  footerWrapper?: ComponentType<{ children: ReactNode }>;
  formId?: string;
  initialPipelineStage?: string | null;
}

const DefaultFooter = ({ children }: { children: ReactNode }) => <>{children}</>;
type LeadFormResolver = NonNullable<Parameters<typeof useForm<LeadForm>>[0]>['resolver'];
const offerAmountStages = new Set([
  'Option / Offre',
  'Réservés',
  'Notaire / Financement',
]);
const CUSTOMER_PAGE_SIZE = 10;
const CUSTOMER_SEARCH_DEBOUNCE = 300;

export function CreateLeadForm({
  open,
  onSuccess,
  onCancel,
  bodyClassName,
  footerWrapper: FooterWrapper = DefaultFooter,
  formId = 'create-lead-form',
  initialPipelineStage = null,
}: Props) {
  const createLead = useCreateLead();
  const smartImport = useLeadSmartImport();
  const [smartImportText, setSmartImportText] = useState('');
  const lastSmartImportTextRef = useRef('');
  const [step, setStep] = useState<1 | 2>(1);
  const [customerPopoverOpen, setCustomerPopoverOpen] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [debouncedCustomerSearch] = useDebounce(
    customerSearch,
    CUSTOMER_SEARCH_DEBOUNCE,
  );
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerResponse | null>(null);
  const formContainerRef = useRef<HTMLDivElement>(null);
  const customerListRef = useRef<HTMLDivElement>(null);
  const customerLoadMoreRef = useRef<HTMLDivElement>(null);

  const form = useForm<LeadForm>({
    resolver: zodResolver(leadFormSchema) as unknown as LeadFormResolver,
    defaultValues: {
      customerMode: 'new',
      customerId: null,
      customerFirstName: '',
      customerLastName: '',
      customerEmail: '',
      customerPhone: '',
      pipelineStage: initialPipelineStage ?? '',
      status: '',
      buyerType: '',
      source: '',
      unitsCount: undefined,
      budgetMin: undefined,
      budgetMax: undefined,
      offerAmount: undefined,
      typologies: [],
    },
  });

  const { data: typologies = [], isLoading: isTypologiesLoading } = useTypologiesQuery();
  const customerMode = form.watch('customerMode');
  const customerIdError = form.formState.errors.customerId?.message;
  const typologyOptions = useMemo(
    () => typologies.map((typology) => ({
      label: typology.code,
      value: typology.code,
    })),
    [typologies],
  );

  const {
    customers,
    fetchNextPage,
    hasNextPage,
    isFetching,
  } = useInfiniteCustomersQuery({
    pageSize: CUSTOMER_PAGE_SIZE,
    filter: debouncedCustomerSearch,
  });

  const customerLabel = useMemo(() => {
    if (!selectedCustomer) return 'Sélectionner un client';
    const name = [selectedCustomer.firstName, selectedCustomer.lastName]
      .filter(Boolean)
      .join(' ');
    return name || selectedCustomer.email || `Client #${selectedCustomer.id ?? ''}`;
  }, [selectedCustomer]);

  const handleSelectCustomer = useCallback((customer: CustomerResponse) => {
    setSelectedCustomer(customer);
    form.setValue('customerId', customer.id ?? null, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setCustomerPopoverOpen(false);
  }, [form]);

  const applySmartImport = useCallback(
    (payload: LeadSmartImportResponse) => {
      if (payload.customerFirstName) {
        form.setValue('customerFirstName', payload.customerFirstName, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (payload.customerLastName) {
        form.setValue('customerLastName', payload.customerLastName, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (payload.customerEmail) {
        form.setValue('customerEmail', payload.customerEmail, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (payload.customerPhone) {
        form.setValue('customerPhone', payload.customerPhone, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (payload.pipelineStage) {
        form.setValue('pipelineStage', payload.pipelineStage, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (payload.status && statusOptions.some((option) => option === payload.status)) {
        form.setValue('status', payload.status, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (payload.buyerType && buyerTypeOptions.some((option) => option === payload.buyerType)) {
        form.setValue('buyerType', payload.buyerType, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (payload.source && sourceOptions.some((option) => option === payload.source)) {
        form.setValue('source', payload.source, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (typeof payload.unitsCount === 'number') {
        form.setValue('unitsCount', payload.unitsCount, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (typeof payload.budgetMin === 'number') {
        form.setValue('budgetMin', payload.budgetMin, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (typeof payload.budgetMax === 'number') {
        form.setValue('budgetMax', payload.budgetMax, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (typeof payload.offerAmount === 'number') {
        form.setValue('offerAmount', payload.offerAmount, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      if (payload.typologies?.length) {
        form.setValue('typologies', payload.typologies, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
    },
    [form],
  );

  const trySelectExistingCustomer = useCallback(async (email?: string | null) => {
    const normalized = email?.trim();
    if (!normalized) return false;
    try {
      const response = await fetchCustomers(0, 5, normalized);
      const match = response.data.find(
        (item) => item.email?.trim().toLowerCase() === normalized.toLowerCase(),
      );
      if (match && match.id != null) {
        form.setValue('customerMode', 'existing', {
          shouldDirty: true,
          shouldValidate: true,
        });
        setSelectedCustomer(match);
        form.setValue('customerId', match.id, {
          shouldDirty: true,
          shouldValidate: true,
        });
        return true;
      }
    } catch {
      // Ignore lookup errors and keep manual flow
    }
    return false;
  }, [form]);

  const handleSmartImport = useCallback(() => {
    const trimmed = smartImportText.trim();
    if (!trimmed || smartImport.isPending || trimmed === lastSmartImportTextRef.current) {
      return;
    }

    smartImport.mutate(
      { text: trimmed },
      {
        onSuccess: async (payload) => {
          lastSmartImportTextRef.current = trimmed;
          applySmartImport(payload);
          const matched = await trySelectExistingCustomer(payload.customerEmail);
          if (!matched) {
            form.setValue('customerMode', 'new', {
              shouldDirty: true,
              shouldValidate: true,
            });
            setSelectedCustomer(null);
            form.setValue('customerId', null, {
              shouldDirty: true,
              shouldValidate: true,
            });
          }
          toast.success("Analyse terminée. Les champs ont été remplis.");
        },
        onError: () => {
          toast.error("Impossible d'analyser le texte pour le moment.");
        },
      },
    );
  }, [applySmartImport, form, smartImport, smartImportText, trySelectExistingCustomer]);

  useEffect(() => {
    if (open === false) {
      form.reset();
      setSmartImportText('');
      lastSmartImportTextRef.current = '';
      setSelectedCustomer(null);
      setCustomerSearch('');
      setCustomerPopoverOpen(false);
      setStep(1);
    }
  }, [open, form]);

  useEffect(() => {
    if (!customerPopoverOpen) return;
    const root = customerListRef.current;
    const target = customerLoadMoreRef.current;
    if (!root || !target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) return;
        if (hasNextPage && !isFetching) {
          fetchNextPage();
        }
      },
      { root, rootMargin: '120px', threshold: 0 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [customerPopoverOpen, hasNextPage, isFetching, fetchNextPage, customers.length]);

  useEffect(() => {
    if (open && initialPipelineStage) {
      form.setValue('pipelineStage', initialPipelineStage, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  }, [open, initialPipelineStage, form]);

  const onSubmit = (values: LeadForm) => {
    const useExistingCustomer = values.customerMode === 'existing' && values.customerId != null;
    createLead.mutate(
      {
        customerMode: values.customerMode,
        customerId: useExistingCustomer ? values.customerId ?? undefined : undefined,
        customerFirstName: useExistingCustomer
          ? undefined
          : values.customerFirstName?.trim() || undefined,
        customerLastName: useExistingCustomer
          ? undefined
          : values.customerLastName?.trim() || '',
        customerEmail: useExistingCustomer ? undefined : values.customerEmail?.trim() || '',
        customerPhone: useExistingCustomer
          ? undefined
          : values.customerPhone?.trim() || undefined,
        pipelineStage: values.pipelineStage?.trim() || undefined,
        status: values.status?.trim() || undefined,
        buyerType: values.buyerType.trim(),
        source: values.source.trim(),
        unitsCount: values.unitsCount,
        budgetMin: values.budgetMin,
        budgetMax: values.budgetMax,
        offerAmount: values.offerAmount,
        typologies: values.typologies?.length ? values.typologies : undefined,
      },
      {
        onSuccess: (createdLead) => {
          form.reset();
          onSuccess?.(createdLead);
          toast.success(
            <div className="flex items-center gap-2">
              <span>Lead créé avec succès !</span>
            </div>,
          );
        },
        onError: (error: Error) => {
          handleAxiosFormError(error, form);
          const step1Fields: (keyof LeadForm)[] = [
            'customerMode', 'customerId', 'customerFirstName',
            'customerLastName', 'customerEmail', 'customerPhone',
          ];
          const errors = form.formState.errors;
          if (step1Fields.some((f) => errors[f])) {
            setStep(1);
          }
          scrollToFirstError(errors);
        },
      },
    );
  };

  const scrollToFirstError = useCallback((errors: FieldErrors<LeadForm>) => {
    const firstError = Object.keys(errors)[0];
    if (!firstError) return;
    form.setFocus(firstError as keyof LeadForm);

    requestAnimationFrame(() => {
      const container = formContainerRef.current;
      if (!container) return;
      const target = container.querySelector<HTMLElement>(`[name="${firstError}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }, [form]);

  const onInvalid = (errors: FieldErrors<LeadForm>) => {
    const step1Fields: (keyof LeadForm)[] = [
      'customerMode', 'customerId', 'customerFirstName',
      'customerLastName', 'customerEmail', 'customerPhone',
    ];
    if (step1Fields.some((f) => errors[f])) {
      setStep(1);
    }
    scrollToFirstError(errors);
  };

  const handleNext = async () => {
    const step1Fields: (keyof LeadForm)[] = customerMode === 'existing'
      ? ['customerId']
      : ['customerLastName', 'customerEmail'];
    const valid = await form.trigger(step1Fields);
    if (valid) {
      setStep(2);
      formContainerRef.current?.scrollTo({ top: 0 });
    }
  };

  return (
    <>
      <div
        ref={formContainerRef}
        className={cn('flex-1 overflow-y-auto scrollbar-thin', bodyClassName)}
      >
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                step === 1
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-primary/20 text-primary',
              )}
            >
              1
            </span>
            <span className={cn('text-sm', step === 1 ? 'font-semibold' : 'text-muted-foreground')}>
              Infos contact
            </span>
          </div>
          <div className="h-px flex-1 bg-border" />
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                step === 2
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              2
            </span>
            <span className={cn('text-sm', step === 2 ? 'font-semibold' : 'text-muted-foreground')}>
              Critères de recherche
            </span>
          </div>
        </div>
        <Form {...form}>
          <form
            id={formId}
            onSubmit={form.handleSubmit(onSubmit, onInvalid)}
            className="space-y-4"
          >
            {/* ── Step 1: Infos contact ── */}
            <div className={cn('space-y-4', step !== 1 && 'hidden')}>
            <div className="rounded-lg border border-purple-500/30 bg-purple-500/5 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">
                  <span className="bg-linear-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
                    ✨ Import Rapide via IA
                  </span>
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSmartImport}
                  disabled={smartImport.isPending || !smartImportText.trim()}
                >
                  {smartImport.isPending && (
                    <IconLoader2 className="animate-spin mr-2 h-4 w-4 text-current" />
                  )}
                  {smartImport.isPending ? 'Analyse...' : 'Analyser'}
                </Button>
              </div>
              <Textarea
                value={smartImportText}
                onChange={(event) => setSmartImportText(event.target.value)}
                onBlur={handleSmartImport}
                placeholder="Collez ici du texte brut (profil LinkedIn, signature d'email, notes de réunion)..."
                rows={4}
                className="text-base"
              />
              <p className="text-xs text-muted-foreground">
                L&apos;analyse remplit automatiquement les champs ci-dessous et tente d&apos;associer un client existant.
              </p>
            </div>
            <div className="space-y-3">
              <FormLabel>Client</FormLabel>
              <Select
                value={customerMode}
                onValueChange={(value) => {
                  const nextMode = value === 'existing' ? 'existing' : 'new';
                  form.setValue('customerMode', nextMode, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  if (nextMode === 'new') {
                    form.setValue('customerId', null, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setSelectedCustomer(null);
                  }
                }}
              >
                <FormControl>
                  <SelectTrigger className="h-11 w-full text-base">
                    <SelectValue placeholder="Choisir un mode" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="new">Nouveau client</SelectItem>
                  <SelectItem value="existing">Client existant</SelectItem>
                </SelectContent>
              </Select>
              {customerIdError && (
                <p className="text-xs text-destructive">{customerIdError}</p>
              )}
            </div>
            {customerMode === 'existing' ? (
              <div className="space-y-2">
                <Popover open={customerPopoverOpen} onOpenChange={setCustomerPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      role="combobox"
                      className="h-11 w-full justify-between text-base"
                    >
                      <span className="truncate">{customerLabel}</span>
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-60" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[320px] p-0" align="start">
                    <Command>
                      <CommandInput
                        placeholder="Rechercher un client..."
                        value={customerSearch}
                        onValueChange={setCustomerSearch}
                      />
                      <CommandList
                        ref={customerListRef}
                        className="max-h-64 overflow-y-auto scrollbar-thin overscroll-contain"
                        onWheelCapture={(event) => {
                          event.stopPropagation();
                        }}
                      >
                        <CommandEmpty>Aucun client trouvé.</CommandEmpty>
                        <CommandGroup>
                          {customers.map((customer) => {
                            const isSelected = customer.id != null &&
                              selectedCustomer?.id === customer.id;
                            const name = [customer.firstName, customer.lastName]
                              .filter(Boolean)
                              .join(' ');
                            return (
                              <CommandItem
                                key={customer.id ?? customer.email ?? name}
                                onSelect={() => handleSelectCustomer(customer)}
                              >
                                <span className="flex items-center gap-2">
                                  <Check
                                    className={cn(
                                      'h-4 w-4',
                                      isSelected ? 'opacity-100' : 'opacity-0',
                                    )}
                                  />
                                  <span className="flex flex-col">
                                    <span className="text-sm font-medium text-white">
                                      {name || customer.email || 'Client'}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {customer.email || 'Sans email'}
                                    </span>
                                  </span>
                                </span>
                              </CommandItem>
                            );
                          })}
                        </CommandGroup>
                        <div ref={customerLoadMoreRef} className="h-1" />
                        {isFetching && (
                          <div className="flex items-center justify-center py-2 text-xs text-muted-foreground">
                            <IconLoader2 className="mr-2 h-3 w-3 animate-spin" />
                            Chargement...
                          </div>
                        )}
                        {!hasNextPage && customers.length > 0 && (
                          <div className="flex items-center justify-center py-2 text-xs text-muted-foreground">
                            Tous les clients sont chargés.
                          </div>
                        )}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {selectedCustomer && (
                  <p className="text-xs text-muted-foreground">
                    {selectedCustomer.email || 'Email indisponible'}
                  </p>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4">
                  <FormField
                    control={form.control}
                    name="customerFirstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prénom</FormLabel>
                        <FormControl>
                          <Input placeholder="Jean" autoComplete="off" className="h-11 text-base" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="customerLastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nom</FormLabel>
                        <FormControl>
                          <Input placeholder="Dupont" autoComplete="off" className="h-11 text-base" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <FormField
                    control={form.control}
                    name="customerEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="jean.dupont@example.com"
                            className="h-11 text-base"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="customerPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Téléphone</FormLabel>
                        <FormControl>
                          <Input placeholder="+33123456789" autoComplete="off" className="h-11 text-base" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            )}
            </div>{/* end step 1 */}

            {/* ── Step 2: Critères de recherche ── */}
            <div className={cn('space-y-4', step !== 2 && 'hidden')}>
            <div className="grid grid-cols-1 gap-4">
              <FormField
                control={form.control}
                name="buyerType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type d&apos;acheteur</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-11 w-full text-base">
                          <SelectValue placeholder="Sélectionner un type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {buyerTypeOptions.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="source"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Source</FormLabel>
                    <Select value={field.value || ''} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-11 w-full text-base">
                          <SelectValue placeholder="Sélectionner une source" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {sourceOptions.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Statut</FormLabel>
                    <Select value={field.value || ''} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-11 w-full text-base">
                          <SelectValue placeholder="Sélectionner un statut" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {statusOptions.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="typologies"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Typologies</FormLabel>
                  <FormControl>
                    <MultiSelect
                      options={typologyOptions}
                      defaultValue={field.value ?? []}
                      onValueChange={field.onChange}
                      placeholder={
                        isTypologiesLoading ? 'Chargement...' : 'Sélectionner des typologies'
                      }
                      searchPlaceholder="Rechercher des typologies..."
                      searchAriaLabel="Rechercher des typologies"
                      searchHelpText="Tapez pour filtrer les typologies. Utilisez les flèches pour naviguer."
                      selectAllLabel="Tout sélectionner"
                      selectAllCountLabel={(count) => ` - ${count} options`}
                      selectAllAriaLabel={(count) => `Tout sélectionner ${count} options`}
                      clearLabel="Effacer"
                      closeLabel="Fermer"
                      emptyIndicator="Aucune typologie trouvée."
                      disabled={isTypologiesLoading}
                      className="w-full min-h-11 text-base"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-4">
              <FormField
                control={form.control}
                name="unitsCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre d&apos;unités</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} placeholder="1" className="h-11 text-base" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="budgetMin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Budget min</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="250000" className="h-11 text-base" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="budgetMax"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Budget max</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="350000" className="h-11 text-base" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {offerAmountStages.has(form.watch('pipelineStage') || '') && (
              <FormField
                control={form.control}
                name="offerAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Offre acceptée</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="320000" className="h-11 text-base" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            </div>{/* end step 2 */}

          </form>
        </Form>
      </div>
      <FooterWrapper>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {step === 1 ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  form.reset();
                  setSmartImportText('');
                  lastSmartImportTextRef.current = '';
                  onCancel?.();
                }}
              >
                Annuler
              </Button>
              <Button
                type="button"
                onClick={handleNext}
                className="bg-linear-to-r from-blue-500 via-purple-500 to-indigo-500 text-white hover:from-blue-600 hover:via-purple-600 hover:to-indigo-600"
              >
                Suivant →
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(1)}
              >
                ← Retour
              </Button>
              <Button
                type="button"
                onClick={form.handleSubmit(onSubmit, onInvalid)}
                disabled={createLead.isPending}
                className="bg-linear-to-r from-blue-500 via-purple-500 to-indigo-500 text-white hover:from-blue-600 hover:via-purple-600 hover:to-indigo-600"
              >
                {createLead.isPending && (
                  <IconLoader2 className="animate-spin mr-2 h-4 w-4 text-white" />
                )}
                {createLead.isPending ? 'Enregistrement...' : 'Créer le Prospect'}
              </Button>
            </>
          )}
        </div>
      </FooterWrapper>
    </>
  );
}
