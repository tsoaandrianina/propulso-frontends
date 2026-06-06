import { Rocket } from 'lucide-react';
import type { ReactNode } from 'react';

interface AuthLayoutProps {
  children: ReactNode;
  appName?: string;
  appTagline?: string;
  heroImage?: string;
  heroTitle?: ReactNode;
  heroSubtitle?: string;
  copyright?: string;
}

export function AuthLayout({
  children,
  appName = 'Propulso',
  appTagline = 'Powered by Innovation',
  heroImage = 'https://storage.googleapis.com/uxpilot-auth.appspot.com/969fc283c3-040cd2bd924ce8a5f512.png',
  heroTitle = (
    <>
      Accélérer le Succès<br />Immobilier
    </>
  ),
  heroSubtitle = 'La plateforme CRM tout-en-un conçue pour les promoteurs immobiliers modernes.',
  copyright,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen bg-dark-bg">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            className="w-full h-full object-cover"
            src={heroImage}
            alt="hero"
          />
        </div>
        <div className="hero-overlay absolute inset-0 bg-linear-to-br from-[rgba(10,14,39,0.7)] to-[rgba(102,126,234,0.3)]" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div>
            <div className="flex items-center space-x-3 mb-8">
              <div className="bg-linear-to-br from-blue-600 to-purple-600 w-12 h-12 rounded-xl flex items-center justify-center shadow-2xl">
                <Rocket className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">{appName}</h1>
                <p className="text-sm text-blue-200">{appTagline}</p>
              </div>
            </div>
          </div>
          <div className="space-y-8">
            <div>
              <h2 className="text-5xl font-bold text-white mb-4 leading-tight">
                {heroTitle}
              </h2>
              <p className="text-xl text-blue-100 leading-relaxed">{heroSubtitle}</p>
            </div>
          </div>
          <div className="text-sm text-blue-200">
            {copyright ?? `© ${new Date().getFullYear()} ${appName}. Tous droits réservés.`}
          </div>
        </div>
      </div>
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-dark-bg">
        {children}
      </div>
    </div>
  );
}
