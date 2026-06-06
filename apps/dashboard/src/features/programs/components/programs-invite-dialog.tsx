import { showSubmittedData } from '@/utils/show-submitted-data';
import { zodResolver } from '@hookform/resolvers/zod';
import { IconMailPlus, IconSend } from '@tabler/icons-react';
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
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const formSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'L’email est requis.' })
    .email({ message: 'Adresse email invalide.' }),
  desc: z.string().optional(),
});
type ProgramInviteForm = z.infer<typeof formSchema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProgramsInviteDialog({ open, onOpenChange }: Props) {
  const form = useForm<ProgramInviteForm>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: '', desc: '' },
  });

  const onSubmit = (values: ProgramInviteForm) => {
    form.reset();
    showSubmittedData(values);
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        form.reset();
        onOpenChange(state);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle className="flex items-center gap-2">
            <IconMailPlus /> Inviter un utilisateur
          </DialogTitle>
          <DialogDescription>
            Invitez un nouveau utilisateur à rejoindre votre équipe en lui envoyant
            une invitation par email. Vous pouvez ajouter une note personnelle.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id="user-program-invite-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Adresse email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="ex : jean.dupont@gmail.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="desc"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (facultatif)</FormLabel>
                  <FormControl>
                    <Textarea
                      className="resize-none"
                      placeholder="Ajoutez un message personnalisé à votre invitation (facultatif)"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter className="gap-y-2">
          <DialogClose asChild>
            <Button variant="outline">Annuler</Button>
          </DialogClose>
          <Button type="submit" form="user-program-invite-form">
            Inviter <IconSend />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
