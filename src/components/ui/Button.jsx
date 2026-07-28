import { Loader2 } from "lucide-react";

const variants = {
  primary: "btn-gradient text-white font-semibold",
  secondary:
    "glass glass-hover text-text-primary font-medium border border-border-glass hover:border-border-glass-hover",
  ghost:
    "text-text-secondary hover:text-text-primary hover:bg-bg-glass transition-colors",
  danger:
    "bg-accent-error/10 text-accent-error border border-accent-error/20 hover:bg-accent-error/20 font-medium",
  success:
    "bg-accent-success/10 text-accent-success border border-accent-success/20 hover:bg-accent-success/20 font-medium",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
  md: "px-5 py-2.5 text-sm rounded-xl gap-2",
  lg: "px-7 py-3.5 text-base rounded-xl gap-2.5",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  ...props
}) {
  return (
    <button
      className={`
        inline-flex items-center justify-center transition-all duration-200
        disabled:opacity-50 cursor-pointer disabled:transform-none
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
