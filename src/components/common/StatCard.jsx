import { motion } from 'framer-motion';

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBgColor = 'bg-primary-50',
  iconColor = 'text-primary-600',
  onClick,
  className = '',
  loading = false,
}) => {
  const Wrapper = onClick ? motion.button : motion.div;

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      whileHover={onClick ? { y: -2 } : undefined}
      onClick={onClick}
      className={`stat-card w-full text-left ${onClick ? 'card-hover cursor-pointer' : ''} ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow leading-snug line-clamp-2">{title}</p>
          {loading ? (
            <div className="skeleton h-7 w-16 mt-2" />
          ) : (
            <p className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-gray-900 tabular whitespace-nowrap">{value}</p>
          )}
          <p className="mt-0.5 min-h-5 text-xs text-gray-500 line-clamp-2">{subtitle || ''}</p>
        </div>
        {Icon && (
          <div className={`stat-icon flex-shrink-0 hidden min-[400px]:flex ${iconBgColor}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
        )}
      </div>
    </Wrapper>
  );
};

export default StatCard;
