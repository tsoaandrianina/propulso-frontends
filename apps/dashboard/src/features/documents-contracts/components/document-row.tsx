
interface DocumentRowProps {
  clientName: string;
  clientPhone: string;
  clientAvatar: string;
  lotId: string;
  documentType: string;
  documentIcon: React.ReactNode;
  date: string;
  status: {
    label: string;
    color: 'green' | 'orange' | 'red';
    icon: React.ReactNode;
  };
  isSelected?: boolean;
  onClick?: () => void;
}

export function DocumentRow({
  clientName,
  clientPhone,
  clientAvatar,
  lotId,
  documentType,
  documentIcon,
  date,
  status,
  isSelected = false,
  onClick,
}: DocumentRowProps) {
  const statusColors = {
    green: 'bg-green-500/20 text-green-400',
    orange: 'bg-orange-500/20 text-orange-400',
    red: 'bg-red-500/20 text-red-400',
  };

  return (
    <div
      className={`doc-row grid grid-cols-12 gap-4 p-4 items-center cursor-pointer border-b border-dark-border transition-all ${
        isSelected
          ? 'selected bg-blue-500/10 border-l-[3px] border-l-blue-500'
          : 'hover:bg-blue-500/5'
      }`}
      onClick={onClick}
    >
      <div className="col-span-3">
        <div className="flex items-center space-x-3">
          <img
            src={clientAvatar}
            alt={clientName}
            className="w-8 h-8 rounded-full"
          />
          <div>
            <div className="font-medium text-sm">{clientName}</div>
            <div className="text-xs text-dark-text-secondary">
              {clientPhone}
            </div>
          </div>
        </div>
      </div>
      <div className="col-span-2">
        <span className="text-blue-400 font-medium">{lotId}</span>
      </div>
      <div className="col-span-3">
        <div className="flex items-center space-x-2">
          {documentIcon}
          <span className="text-sm">{documentType}</span>
        </div>
      </div>
      <div className="col-span-2">
        <span className="text-sm text-dark-text-secondary">{date}</span>
      </div>
      <div className="col-span-2">
        <span
          className={`${statusColors[status.color]} px-3 py-1 rounded-full text-xs font-medium inline-flex items-center`}
        >
          {status.icon}
          <span className="ml-1">{status.label}</span>
        </span>
      </div>
    </div>
  );
}
