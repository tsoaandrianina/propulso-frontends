import { FaCheck, FaClock, FaHourglassHalf, FaRoute } from 'react-icons/fa6';

interface TrackingStep {
  title: string;
  status: 'completed' | 'pending' | 'upcoming';
  date: string;
  description: string;
  details?: string;
}

interface LegalTrackingProps {
  steps: TrackingStep[];
}

export function LegalTracking({ steps }: LegalTrackingProps) {
  const getStepConfig = (status: TrackingStep['status']) => {
    switch (status) {
      case 'completed':
        return {
          bgColor: 'bg-green-500/20',
          icon: <FaCheck className="text-green-400" />,
          borderColor: 'border-green-500/30',
          statusText: 'Terminé',
          statusColor: 'text-green-400',
        };
      case 'pending':
        return {
          bgColor: 'bg-orange-500/20',
          icon: <FaHourglassHalf className="text-orange-400" />,
          borderColor: 'border-orange-500/30',
          statusText: 'En Attente',
          statusColor: 'text-orange-400',
        };
      case 'upcoming':
        return {
          bgColor: 'bg-gray-500/20',
          icon: <FaClock className="text-gray-400" />,
          borderColor: 'border-gray-500/30',
          statusText: 'À Venir',
          statusColor: 'text-gray-400',
        };
    }
  };

  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-dark-text-secondary uppercase mb-4 flex items-center">
        <FaRoute className="text-purple-400 mr-2" />
        Suivi Parcours Juridique
      </h3>
      <div className="bg-dark-bg rounded-lg border border-dark-border p-6">
        <div className="space-y-6">
          {steps.map((step, index) => {
            const config = getStepConfig(step.status);
            const isLast = index === steps.length - 1;

            return (
              <div key={index}>
                <div className="flex items-start space-x-4">
                  <div className="shrink-0">
                    <div className={`w-10 h-10 rounded-full ${config.bgColor} flex items-center justify-center`}>
                      {config.icon}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <div className="font-semibold text-sm">{step.title}</div>
                      <span className={`text-xs ${config.statusColor}`}>{config.statusText}</span>
                    </div>
                    <div className="text-xs text-dark-text-secondary">{step.description}</div>
                    {step.details && (
                      <div className="text-xs text-dark-text-secondary mt-1">{step.details}</div>
                    )}
                  </div>
                </div>
                {!isLast && (
                  <div className={`border-l-2 ${config.borderColor} ml-5 h-6`}></div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

