import { useSearch } from '@tanstack/react-router'
import AuthLayout from '../auth-layout'
import { ResetPasswordForm } from './components/reset-password-form'

export default function ResetPassword() {
  const search = useSearch({ from: '/(auth)/reset-password' })
  const token = typeof search?.token === 'string' ? search.token : undefined

  return (
    <AuthLayout>
      <div className='w-full max-w-md'>
        <div className='text-center mb-8'>
          <h2 className='text-3xl font-bold text-white mb-2'>
            Réinitialiser le mot de passe
          </h2>
          <p className='text-dark-text-secondary'>
            Entrez un nouveau mot de passe pour accéder à votre compte.
          </p>
        </div>
        <ResetPasswordForm token={token} />
        <p className='text-dark-text-secondary mt-6 text-center text-sm'>
          Le lien est expiré ? Demandez un nouveau lien dans la page
          &quot;Mot de passe oublié&quot;.
        </p>
      </div>
    </AuthLayout>
  )
}
