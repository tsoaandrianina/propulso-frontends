interface PaymentStepProps {
  color: string;
  title: string;
  amount: string;
  description: string;
  isLast?: boolean;
}

export function PaymentStep({
  color,
  title,
  amount,
  description,
  isLast,
}: PaymentStepProps) {
  return (
    <div className="flex items-start space-x-3">
      <div className="flex flex-col items-center mt-1">
        <div className={`${color} w-3 h-3 rounded-full`}></div>
        {!isLast && <div className="w-px h-full bg-dark-border mt-2"></div>}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium">{title}</span>
          <span className="font-semibold">{amount}</span>
        </div>
        <div className="text-xs text-dark-text-secondary">{description}</div>
      </div>
    </div>
  );
}

