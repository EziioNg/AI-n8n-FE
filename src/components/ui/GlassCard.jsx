export default function GlassCard({
  children,
  className = "",
  hover = true,
  glow = false,
  ...props
}) {
  return (
    <div
      className={`
        glass rounded-2xl p-6
        ${hover ? "glass-hover transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-accent-purple/5" : ""}
        ${glow ? "glow-border" : ""}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}
