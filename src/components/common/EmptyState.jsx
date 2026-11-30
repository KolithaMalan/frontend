import { FiInbox, FiPlus } from 'react-icons/fi';

const EmptyState = ({
  icon: Icon = FiInbox,
  title = 'Nothing here yet',
  description = 'There are no items to display at the moment.',
  actionLabel,
  onAction,
  compact = false,
}) => (
  <div className={`flex flex-col items-center justify-center text-center px-4 ${compact ? 'py-8' : 'py-14'}`}>
    <div className="w-14 h-14 rounded-2xl bg-accent-soft flex items-center justify-center mb-4">
      <Icon className="w-7 h-7 text-accent" />
    </div>
    <h3 className="text-base font-bold text-gray-900">{title}</h3>
    {description && <p className="mt-1 text-sm text-muted max-w-sm">{description}</p>}
    {actionLabel && onAction && (
      <button type="button" onClick={onAction} className="btn btn-primary mt-5">
        <FiPlus className="w-4 h-4" />
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
