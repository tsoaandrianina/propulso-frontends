'use client'

import { useInviteUser } from '@/hooks/api/mutation/use-user-invite'
import { useAuth } from '@/hooks/use-auth'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@workspace/ui/components/button'
import {
  Dialog,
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
import { type User } from '../data/schema'

const formSchema = z
  .object({
    firstName: z.string().min(1, { message: 'Le prénom est requis.' }),
    lastName: z.string().min(1, { message: 'Le nom est requis.' }),
    email: z
      .string()
      .min(1, { message: "L'email est requis." })
      .email({ message: "L'email est invalide." }),
    role: z.string().min(1, { message: 'Le rôle est requis.' }),
    isEdit: z.boolean(),
  })
type UserForm = z.infer<typeof formSchema>

interface Props {
  currentRow?: User
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UsersActionDialog({ currentRow, open, onOpenChange }: Props) {
  const isEdit = !!currentRow
  const { user } = useAuth()
  const inviteUser = useInviteUser()
  const userRole = user?.role?.toUpperCase()
  const canAssignAdmin = userRole === 'ADMIN'
  const availableRoles = canAssignAdmin
    ? userTypes
    : userTypes.filter(({ value }) => value !== 'ADMIN')
  const canAssignRole = userRole === 'MANAGER' || userRole === 'ADMIN'
  const form = useForm<UserForm>({
    resolver: zodResolver(formSchema),
    defaultValues: isEdit
      ? {
          firstName: currentRow?.firstName ?? '',
          lastName: currentRow?.lastName ?? '',
          email: currentRow?.email ?? '',
          role: currentRow?.role ?? '',
          isEdit,
        }
      : {
          firstName: '',
          lastName: '',
          email: '',
          role: '',
          isEdit,
        },
  })

  const onSubmit = (values: UserForm) => {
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
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader className='text-left'>
          <DialogTitle>
            {isEdit ? "Modifier l'utilisateur" : 'Ajouter un utilisateur'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Mettez à jour les informations de l'utilisateur."
              : 'Créez un nouvel utilisateur.'}
          </DialogDescription>
        </DialogHeader>
        <div className='-mr-4 h-64 w-full overflow-y-auto py-1 pr-4'>
          <Form {...form}>
            <form
              id='user-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-4 p-0.5'
            >
              <FormField
                control={form.control}
                name='firstName'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-right'>
                      Prénom
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder='Jean'
                        className='col-span-4'
                        autoComplete='off'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='lastName'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-right'>
                      Nom
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder='Dupont'
                        className='col-span-4'
                        autoComplete='off'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-right'>
                      Email
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder='jean.dupont@gmail.com'
                        className='col-span-4'
                        {...field}
                      />
                    </FormControl>
                    <p className='col-span-4 col-start-3 text-xs text-muted-foreground'>
                      Un email d’invitation sera envoyé pour permettre à
                      l’utilisateur de définir son mot de passe.
                    </p>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='role'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-right'>
                      Rôle
                    </FormLabel>
                    <SelectDropdown
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                      placeholder='Sélectionner un rôle'
                      className='col-span-4 w-full'
                      items={availableRoles.map(({ label, value }) => ({
                        label,
                        value,
                      }))}
                    />
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </div>
        <DialogFooter className='gap-2'>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            type='submit'
            form='user-form'
            disabled={inviteUser.isPending}
            className='bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
          >
            {inviteUser.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
