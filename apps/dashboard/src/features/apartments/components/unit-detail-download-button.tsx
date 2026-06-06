import { FaDownload } from 'react-icons/fa6';

interface DownloadButtonProps {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  description: string;
}

export function DownloadButton({
  icon,
  iconBg,
  title,
  description,
}: DownloadButtonProps) {
  return (
    <button className="w-full flex items-center justify-between bg-dark-bg hover:bg-dark-border border border-dark-border rounded-lg p-4 transition-all group">
      <div className="flex items-center space-x-3">
        <div className={`${iconBg} p-2 rounded-lg`}>{icon}</div>
        <div className="text-left">
          <div className="font-medium">{title}</div>
          <div className="text-xs text-dark-text-secondary">{description}</div>
        </div>
      </div>
      <FaDownload className="text-dark-text-secondary group-hover:text-white transition-colors" />
    </button>
  );
}

