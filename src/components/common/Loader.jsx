const SIZES = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };

const Loader = ({ size = 'md', fullScreen = false, text = 'Loading...' }) => {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3" role="status" aria-live="polite">
      <div className={`spinner ${SIZES[size] || SIZES.md}`} />
      {text && <p className="text-sm font-medium text-muted">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return <div className="fixed inset-0 z-50 flex items-center justify-center bg-app">{spinner}</div>;
  }

  return <div className="flex items-center justify-center py-12">{spinner}</div>;
};

/** Placeholder blocks shown while a list loads */
export const SkeletonList = ({ rows = 3, className = '' }) => (
  <div className={`space-y-3 ${className}`} aria-hidden="true">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="card">
        <div className="skeleton h-4 w-1/3 mb-3" />
        <div className="skeleton h-3 w-2/3 mb-2" />
        <div className="skeleton h-3 w-1/2" />
      </div>
    ))}
  </div>
);

export default Loader;
