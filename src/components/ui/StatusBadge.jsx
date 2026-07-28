import { Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";

const statusConfig = {
  pending: {
    label: "Pending",
    icon: Clock,
    classes: "bg-accent-warning/10 text-accent-warning border-accent-warning/20",
  },
  processing: {
    label: "Processing",
    icon: Loader2,
    classes: "bg-accent-blue/10 text-accent-blue border-accent-blue/20",
    iconClass: "animate-spin",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    classes: "bg-accent-success/10 text-accent-success border-accent-success/20",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    classes: "bg-accent-error/10 text-accent-error border-accent-error/20",
  },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full border ${config.classes}`}
    >
      <Icon className={`w-3 h-3 ${config.iconClass || ""}`} />
      {config.label}
    </span>
  );
}
