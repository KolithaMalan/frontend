import {
  RIDE_STATUS_LABELS,
  VEHICLE_STATUS_LABELS,
  ROLE_LABELS,
} from '../../utils/constants';

// One consistent badge style for every status in the app.
const RIDE_TONES = {
  pending: 'warning',
  awaiting_pm: 'warning',
  awaiting_admin: 'warning',
  pm_approved: 'info',
  approved: 'info',
  assigned: 'teal',
  in_progress: 'accent',
  completed: 'success',
  rejected: 'danger',
  cancelled: 'gray',
};

const VEHICLE_TONES = { available: 'success', busy: 'warning', maintenance: 'danger' };
const DRIVER_TONES = { active: 'success', inactive: 'gray', available: 'success', busy: 'warning' };
const DRIVER_LABELS = { active: 'Active', inactive: 'Inactive', available: 'Available', busy: 'Busy' };
const ROLE_TONES = { user: 'info', admin: 'teal', project_manager: 'accent' };

const CONFIG = {
  ride: [RIDE_STATUS_LABELS, RIDE_TONES],
  vehicle: [VEHICLE_STATUS_LABELS, VEHICLE_TONES],
  driver: [DRIVER_LABELS, DRIVER_TONES],
  role: [ROLE_LABELS, ROLE_TONES],
};

const SIZES = {
  sm: '',
  md: 'text-[0.8125rem] px-3 py-1',
  lg: 'text-sm px-3.5 py-1.5',
};

const StatusBadge = ({ status, type = 'ride', size = 'sm', showDot = true, className = '' }) => {
  if (!status) return null;
  const [labels, tones] = CONFIG[type] || CONFIG.ride;
  const tone = tones[status] || 'gray';
  const label = labels[status] || String(status).replace(/_/g, ' ');

  return (
    <span className={`badge badge-${tone} ${showDot ? 'badge-dot' : ''} ${SIZES[size] || ''} ${className}`}>
      {label}
    </span>
  );
};

export default StatusBadge;
