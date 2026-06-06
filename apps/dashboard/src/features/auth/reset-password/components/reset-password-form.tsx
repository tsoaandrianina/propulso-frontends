import { useResetPassword } from '@/hooks/api/mutation/use-reset-password'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@workspace/ui/components/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@workspace/ui/components/form'
import { Input } from '@workspace/ui/components/input'
import { cn } from '@workspace/ui/lib/utils'
import { type HTMLAttributes, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { FaLock, FaEye, FaEyeSlash } from 'react-icons/fa6'

type ResetFormProps = HTMLAttributes<HTMLFormElement>

const formSchema = z
  .object({
    password: z
      .string()
      .min(8, { message: 'Le mot de passe doit contenir au moins 8 caractères.' }),
    confirmPassword: z
      .string()
      .min(1, { message: 'Veuillez confirmer le mot de passe.' }),
  })
  .superRefine(({ password, confirmPassword }, ctx) => {
    if (password !== confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Les mots de passe ne correspondent pas.',
        path: ['confirmPassword'],
      })
    }
  })

interface Props extends ResetFormProps {
  token?: string
}

export function ResetPasswordForm({ className, token, ...props }: Props) {
  const resetPassword = useResetPassword()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  function onSubmit(data: z.infer<typeof formSchema>) {
    if (!token) {
      toast.error('Token invalide ou manquant.')
      return
    }

    resetPassword.mutate(
      { token, password: data.password },
      {
        onSuccess: () => {
          toast.success('Mot de passe mis à jour.')
          form.reset()
          void navigate({ to: '/sign-in' })
        },
        onError: (error: Error) => {
          toast.error(
            error.message || "Erreur lors de la mise à jour du mot de passe."
          )
        },
      }
    )
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn('space-y-5', className)}
        {...props}
      >
        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem>
              <FormLabel className='block text-sm font-medium text-dark-text-secondary mb-2'>
                Nouveau mot de passe
              </FormLabel>
              <FormControl>
                <div className='relative'>
                  <div className='absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none'>
                    <FaLock className='text-dark-text-secondary' />
                  </div>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder='••••••••'
                    className='w-full bg-dark-card border border-dark-border rounded-xl py-3 pl-12 pr-12 text-white placeholder-white/90! focus:outline-none focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 transition-all'
                    {...field}
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword((value) => !value)}
                    className='absolute inset-y-0 right-0 pr-4 flex items-center'
                  >
                    {showPassword ? (
                      <FaEyeSlash className='text-dark-text-secondary hover:text-white transition-colors' />
                    ) : (
                      <FaEye className='text-dark-text-secondary hover:text-white transition-colors' />
                    )}
                  </button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='confirmPassword'
          render={({ field }) => (
            <FormItem>
              <FormLabel className='block text-sm font-medium text-dark-text-secondary mb-2'>
                Confirmer le mot de passe
              </FormLabel>
              <FormControl>
                <div className='relative'>
                  <div className='absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none'>
                    <FaLock className='text-dark-text-secondary' />
                  </div>
                  <Input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder='••••••••'
                    className='w-full bg-dark-card border border-dark-border rounded-xl py-3 pl-12 pr-12 text-white placeholder-white/90! focus:outline-none focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 transition-all'
                    {...field}
                  />
                  <button
                    type='button'
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className='absolute inset-y-0 right-0 pr-4 flex items-center'
                  >
                    {showConfirmPassword ? (
                      <FaEyeSlash className='text-dark-text-secondary hover:text-white transition-colors' />
                    ) : (
                      <FaEye className='text-dark-text-secondary hover:text-white transition-colors' />
                    )}
                  </button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          className='w-full py-3 rounded-xl font-semibold text-white shadow-lg bg-linear-to-r from-[#667eea] to-[#764ba2] hover:opacity-90 hover:translate-y-[-2px] hover:shadow-[0_10px_25px_rgba(102,126,234,0.3)] transition-all'
          disabled={resetPassword.isPending}
        >
          {resetPassword.isPending ? 'Enregistrement...' : 'Mettre à jour'}
        </Button>
      </form>
    </Form>
  )
}
