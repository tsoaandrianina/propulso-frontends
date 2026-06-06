import { FaRocket } from 'react-icons/fa6';

interface Props {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: Props) {
  return (
    <div className="flex min-h-screen bg-dark-bg">
      {/* Left Panel - Hero Section */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            className="w-full h-full object-cover"
            src="https://storage.googleapis.com/uxpilot-auth.appspot.com/969fc283c3-040cd2bd924ce8a5f512.png"
            alt="modern luxury skyscraper at dusk blue hour, architectural photography, premium real estate development"
          />
        </div>
        <div className="hero-overlay absolute inset-0 bg-linear-to-br from-[rgba(10,14,39,0.7)] to-[rgba(102,126,234,0.3)]"></div>

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div>
            <div className="flex items-center space-x-3 mb-8">
              <div className="bg-linear-to-br from-blue-600 to-purple-600 w-12 h-12 rounded-xl flex items-center justify-center shadow-2xl">
                <FaRocket className="text-white text-2xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Propulso</h1>
                <p className="text-sm text-blue-200">Powered by Innovation</p>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="text-5xl font-bold text-white mb-4 leading-tight">
                Accélérer le Succès<br />
                Immobilier
              </h2>
              <p className="text-xl text-blue-100 leading-relaxed">
                La plateforme CRM tout-en-un conçue pour les promoteurs immobiliers modernes. Gérez vos programmes, leads et ventes avec
                intelligence artificielle.
              </p>
            </div>
          </div>

          <div className="text-sm text-blue-200">
            © {new Date().getFullYear()} Propulso. Tous droits réservés.
          </div>
        </div>
      </div>

      {/* Right Panel - Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-dark-bg">{children}</div>
    </div>
  );
}
