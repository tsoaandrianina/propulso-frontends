'use client';

import { useSaveFloor } from '@/hooks/api/mutation/use-floor';
import { handleAxiosFormError } from '@/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { IconLoader2 } from '@tabler/icons-react';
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
import { Input } from '@workspace/ui/components/input';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { floorFormSchema, type Floor, type FloorForm } from '../schemas';

interface Props {
  currentRow?: Floor;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FloorsActionDialog({ currentRow, open, onOpenChange }: Props) {
  const isEdit = !!currentRow;
  const saveFloor = useSaveFloor({ id: currentRow?.id });

  const form = useForm<FloorForm>({
    resolver: zodResolver(floorFormSchema),
    defaultValues: isEdit
      ? {
          ...currentRow,
          isEdit,
        }
      : {
          level: undefined,
          name: '',
          isEdit,
        },
  });

  const onSubmit = (values: FloorForm) => {
    saveFloor.mutate(values, {
      onSuccess: () => {
        form.reset();
        onOpenChange(false);

        toast.success(
          <div className="flex items-center gap-2">
            <span>Etage {isEdit ? 'modifié' : 'créé'} avec succès !</span>
          </div>,
        );
      },
      onError: (error: Error) => {
        handleAxiosFormError(error, form);
      },
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        form.reset();
        onOpenChange(state);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="text-left">
          <DialogTitle>
            {isEdit ? "Modifier l'étage" : 'Ajouter un nouveau étage'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Modifiez les informations de l'étage ici."
              : 'Créez un nouveau étage ici.'}{' '}
            Cliquez sur enregistrer quand vous avez terminé.
          </DialogDescription>
        </DialogHeader>
        <div className="-mr-4 max-h-56 w-full overflow-y-auto py-1 pr-4">
          <Form {...form}>
            <form
              id="user-form"
              onSubmit={form.handleSubmit(onSubmit)}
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
                        placeholder="Ex: RDC"
                        className="col-span-4"
                        autoComplete="off"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="col-span-4 col-start-3" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="level"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1">
                    <FormLabel className="col-span-2 text-right">
                      Niveau
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="1"
                        placeholder="Ex. 0 pour RDC, 1 pour 1er étage"
                        className="col-span-4"
                        value={field.value ?? ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          field.onChange(val === '' ? undefined : Number(val));
                        }}
                      />
                    </FormControl>
                    <FormMessage className="col-span-4 col-start-3" />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </div>
        <DialogFooter>
          <Button
            type="submit"
            form="user-form"
            disabled={saveFloor.isPending}
            className="bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          >
            {saveFloor.isPending && (
              <IconLoader2 className="animate-spin mr-2 h-4 w-4 text-white" />
            )}
            {saveFloor.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
