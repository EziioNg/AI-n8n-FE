export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Primary purple orb */}
      <div
        className="absolute w-[600px] h-[600px] rounded-full animate-float-1 opacity-20 blur-[120px]"
        style={{
          background: 'radial-gradient(circle, #6c5ce7, transparent 70%)',
          top: '-10%',
          right: '-5%',
        }}
      />
      {/* Secondary blue orb */}
      <div
        className="absolute w-[500px] h-[500px] rounded-full animate-float-2 opacity-15 blur-[100px]"
        style={{
          background: 'radial-gradient(circle, #00d2ff, transparent 70%)',
          bottom: '10%',
          left: '-10%',
        }}
      />
      {/* Tertiary accent orb */}
      <div
        className="absolute w-[400px] h-[400px] rounded-full animate-float-3 opacity-10 blur-[80px]"
        style={{
          background: 'radial-gradient(circle, #a855f7, transparent 70%)',
          top: '50%',
          left: '40%',
        }}
      />
      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />
    </div>
  );
}
