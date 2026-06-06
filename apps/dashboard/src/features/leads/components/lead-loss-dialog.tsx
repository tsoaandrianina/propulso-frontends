import { useEffect } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';
import { Textarea } from '@workspace/ui/components/textarea';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { LostReason } from '../schemas/kanban';

const lossReasonOptions: { label: LostReason; value: LostReason }[] = [
  { label: 'Prix trop élevé', value: 'Prix trop élevé' },
  { label: 'Achat concurrent', value: 'Achat concurrent' },
  { label: 'Refus Prêt', value: 'Refus Prêt' },
  { label: 'Plus de nouvelles', value: 'Plus de nouvelles' },
];

const formSchema = z.object({
  lossReason: z.enum(['Prix trop élevé', 'Achat concurrent', 'Refus Prêt', 'Plus de nouvelles'], {
    required_error: 'Le motif de perte est requis.',
  }),
  lossComment: z
    .string()
    .trim()
    .min(1, { message: 'Le commentaire est requis.' }),
});

type LeadLossForm = z.infer<typeof formSchema>;

interface LeadLossDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (payload: { lossReason: LostReason; lossComment: string }) => Promise<void> | void;
  leadLabel?: string | null;
}

export function LeadLossDialog({
  open,
  onOpenChange,
  onConfirm,
  leadLabel,
}: LeadLossDialogProps) {
  const form = useForm<LeadLossForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      lossReason: undefined,
      lossComment: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      lossReason: undefined,
      lossComment: '',
    });
  }, [form, open]);

  const handleSubmit = async (values: LeadLossForm) => {
    await onConfirm({
      lossReason: values.lossReason,
      lossComment: values.lossComment,
    });
  };

  const isSubmitting = form.formState.isSubmitting;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="text-left">
          <DialogTitle>Marquer comme perdu / abandon</DialogTitle>
          <DialogDescription>
            {leadLabel
              ? `Indiquez le motif et le commentaire pour ${leadLabel}.`
              : 'Indiquez le motif et le commentaire avant de déplacer ce lead.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id="lead-loss-form"
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="lossReason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Motif de perte</FormLabel>
                  <FormControl>
                    <Select
                      value={field.value ?? ''}
                      onValueChange={(value) => field.onChange(value as LostReason)}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger className="w-full border-dark-border bg-dark-bg text-white">
                        <SelectValue placeholder="Sélectionner un motif" />
                      </SelectTrigger>
                      <SelectContent className="bg-dark-bg text-white border-dark-border">
                        {lossReasonOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lossComment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Commentaire libre</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Expliquez la perte..."
                      rows={4}
                      className="resize-none"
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
            form="lead-loss-form"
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
