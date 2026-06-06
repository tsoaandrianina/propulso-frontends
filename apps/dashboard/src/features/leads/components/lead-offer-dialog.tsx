import { useEffect, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@workspace/ui/components/button';
import {
  Dialog,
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
import { DatePicker } from '@workspace/ui/components/date';
import { Input } from '@workspace/ui/components/input';
import type { Resolver } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ApartmentMultiSelect } from './apartment-multi-select';
import { format, addDays } from 'date-fns';

const depositAmountSchema = z
  .string()
  .optional()
  .refine((value) => {
    if (!value || value.trim() === '') return true;
    const parsed = Number(value);
    return !Number.isNaN(parsed) && parsed >= 0;
  }, {
    message: 'Le montant doit être positif.',
  });

const formSchema = z.object({
  apartmentIds: z.array(z.number().int()).min(1, {
    message: 'Sélectionnez au moins un lot disponible.',
  }),
  expiredAt: z.string().min(1, { message: "La date de fin d'option est requise." }),
  depositAmount: depositAmountSchema,
});

type LeadOfferForm = z.infer<typeof formSchema>;

interface LeadOfferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (payload: { apartmentIds: number[]; expiredAt: string; depositAmount?: number }) => Promise<void> | void;
  leadLabel?: string | null;
  typologies?: string[] | null;
  minPrice?: number | null;
  maxPrice?: number | null;
}


export function LeadOfferDialog({
  open,
  onOpenChange,
  onConfirm,
  leadLabel,
  typologies,
  minPrice,
  maxPrice,
}: LeadOfferDialogProps) {
  const defaultExpiry = useMemo(
    () => format(addDays(new Date(), 3), 'yyyy-MM-dd'),
    [],
  );

  const form = useForm<LeadOfferForm>({
    resolver: zodResolver(formSchema) as Resolver<LeadOfferForm>,
    defaultValues: {
      apartmentIds: [],
      expiredAt: defaultExpiry,
      depositAmount: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      apartmentIds: [],
      expiredAt: defaultExpiry,
      depositAmount: '',
    });
  }, [defaultExpiry, form, open]);

  const handleSubmit = async (values: LeadOfferForm) => {
    const depositAmount =
      values.depositAmount && values.depositAmount.trim() !== ''
        ? Number(values.depositAmount)
        : undefined;
    await onConfirm({
      apartmentIds: values.apartmentIds,
      expiredAt: values.expiredAt,
      depositAmount,
    });
  };

  const isSubmitting = form.formState.isSubmitting;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader className="text-left">
          <DialogTitle>Préparer l&apos;option / offre</DialogTitle>
          <DialogDescription>
            {leadLabel
              ? `Complétez les informations d'offre pour ${leadLabel}.`
              : 'Complétez les informations d&apos;offre avant de déplacer ce lead.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id="lead-offer-form"
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="apartmentIds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sélecteur de lot (disponibles)</FormLabel>
                  <FormControl>
                    <ApartmentMultiSelect
                      selectedIds={field.value}
                      onChangeIds={(ids) => field.onChange(ids)}
                      typologies={typologies ?? null}
                      minPrice={minPrice ?? null}
                      maxPrice={maxPrice ?? null}
                      statusFilter={['AVAILABLE']}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="expiredAt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date de fin d&apos;option</FormLabel>
                  <FormControl>
                    <DatePicker
                      value={field.value ? new Date(field.value + 'T00:00:00') : undefined}
                      onChange={(date) => {
                        if (date) {
                          field.onChange(format(date, 'yyyy-MM-dd'));
                        }
                      }}
                      className="w-full border-dark-border bg-dark-bg text-white"
                      placeholder="Sélectionner une date"
                      disabledDays={{ before: new Date() }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="depositAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Montant dépôt de garantie (optionnel)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      step="100"
                      placeholder="Ex: 5000"
                      className="bg-dark-bg border-dark-border text-white"
                      value={field.value ?? ''}
                      onChange={(event) => field.onChange(event.target.value)}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter className="gap-y-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button
            type="submit"
            form="lead-offer-form"
            disabled={isSubmitting}
            className="bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          >
            Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
