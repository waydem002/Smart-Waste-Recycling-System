const GlassPanel = ({
  children,
  className = '',
}) => {
  return (
    <div
      className={`glass rounded-[32px] border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.35)] overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
};

export default GlassPanel;