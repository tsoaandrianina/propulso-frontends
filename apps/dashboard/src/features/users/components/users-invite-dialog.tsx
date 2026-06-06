import { useInviteUser } from '@/hooks/api/mutation/use-user-invite'
import { useAuth } from '@/hooks/use-auth'
import { zodResolver } from '@hookform/resolvers/zod'
import { IconMailPlus, IconSend } from '@tabler/icons-react'
import { Button } from '@workspace/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@workspace/ui/components/form'
import { Input } from '@workspace/ui/components/input'
import { SelectDropdown } from '@workspace/ui/components/select-dropdown'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { userTypes } from '../data/data'

const formSchema = z.object({
  firstName: z
    .string()
    .min(1, { message: 'First name is required.' })
    .max(50, { message: 'First name is too long.' }),
  lastName: z
    .string()
    .min(1, { message: 'Last name is required.' })
    .max(50, { message: 'Last name is too long.' }),
  email: z
    .string()
    .min(1, { message: 'Email is required.' })
    .email({ message: 'Email is invalid.' }),
  role: z.string().optional(),
})
type UserInviteForm = z.infer<typeof formSchema>

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UsersInviteDialog({ open, onOpenChange }: Props) {
  const { user } = useAuth()
  const inviteUser = useInviteUser()
  const userRole = user?.role?.toUpperCase()
  const canAssignRole = userRole === 'MANAGER' || userRole === 'ADMIN'

  const form = useForm<UserInviteForm>({
    resolver: zodResolver(formSchema),
    defaultValues: { firstName: '', lastName: '', email: '', role: '' },
  })

  const onSubmit = (values: UserInviteForm) => {
    if (canAssignRole && !values.role) {
      form.setError('role', { message: 'Role is required.' })
      return
    }

    const resolvedRole = canAssignRole ? values.role : 'SALES'
    inviteUser.mutate(
      {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        role: resolvedRole as 'MANAGER' | 'SALES',
      },
      {
        onSuccess: () => {
          toast.success('Invitation envoyée avec succès.')
          form.reset()
          onOpenChange(false)
        },
        onError: (error: Error) => {
          toast.error(
            error.message || "Erreur lors de l'envoi de l'invitation."
          )
        },
      }
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        form.reset()
        onOpenChange(state)
      }}
    >
      <DialogContent className='sm:max-w-md'>
        <DialogHeader className='text-left'>
          <DialogTitle className='flex items-center gap-2'>
            <IconMailPlus /> Inviter un utilisateur
          </DialogTitle>
          <DialogDescription>
            Invitez un nouvel utilisateur à rejoindre votre équipe en lui
            envoyant un email d’invitation. Attribuez un rôle pour définir son
            niveau d’accès.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='user-invite-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='firstName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prénom</FormLabel>
                  <FormControl>
                    <Input placeholder='Ex: Jean' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='lastName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom</FormLabel>
                  <FormControl>
                    <Input placeholder='Ex: Dupont' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='email'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type='email'
                      placeholder='eg: john.doe@gmail.com'
                      {...field}
                    />
                  </FormControl>
                  <p className='text-sm text-muted-foreground'>
                    Un email d’invitation sera envoyé pour permettre à
                    l’utilisateur de définir son mot de passe.
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
            {canAssignRole && (
              <FormField
                control={form.control}
                name='role'
                render={({ field }) => (
                  <FormItem className='space-y-1'>
                    <FormLabel>Role</FormLabel>
                    <SelectDropdown
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                      placeholder='Select a role'
                      items={userTypes
                        .filter(({ value }) => value !== 'ADMIN')
                        .map(({ label, value }) => ({
                          label,
                          value,
                        }))}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </form>
        </Form>
        <DialogFooter className='gap-y-2'>
          <DialogClose asChild>
            <Button variant='outline'>Cancel</Button>
          </DialogClose>
          <Button type='submit' form='user-invite-form'>
            Invite <IconSend />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
