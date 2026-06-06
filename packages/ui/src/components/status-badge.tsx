import { Badge } from "@workspace/ui/components/badge";
import { Status, STATUS_LABELS } from "@workspace/ui/constants/status";
import { cn } from "@workspace/ui/lib/utils";

const StatusBadge = ({
  status,
  className = "",
}: {
  status: Status;
  className?: string;
}) => {
  const getStatusStyles = (status: Status) => {
    switch (status) {
      case "AVAILABLE":
        return "border-transparent bg-green-500 text-white";
      case "OPTIONED":
        return "border-transparent bg-amber-500 text-white";
      case "RESERVED":
        return "border-transparent bg-red-500 text-white";
      case "SIGNED":
        return "border-transparent bg-purple-500 text-white";
      case "DELIVERED":
        return "border-transparent bg-blue-500 text-white";
      case "UNAVAILABLE":
        return "border-transparent bg-gray-500 text-white";
      default:
        return "";
    }
  };

  return (
    <Badge variant="outline" className={cn(getStatusStyles(status), className)}>
      {STATUS_LABELS[status]}
    </Badge>
  );
};

export { StatusBadge };

