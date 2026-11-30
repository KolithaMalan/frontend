import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTruck, FiCheckCircle, FiClock, FiMapPin, FiPlus, FiRefreshCw, FiNavigation, FiCalendar, FiTrash2, FiXCircle, FiUser, FiPhone, FiAlertCircle } from 'react-icons/fi';
import { ridesAPI } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { SkeletonList } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import RideRequestForm from '../../components/rides/RideRequestForm';
import { formatDate, formatDistance, formatRideId, formatTimeRange } from '../../utils/formatters';
import { RIDE_TYPE_LABELS } from '../../utils/constants';
import toast from 'react-hot-toast';

const PENDING = ['pending', 'awaiting_pm', 'awaiting_admin'];
const ACTIVE = [...PENDING, 'approved', 'pm_approved', 'assigned', 'in_progress'];
const CLOSED = ['rejected', 'cancelled'];

const FILTERS = [
  { id: 'active', label: 'Active', match: (r) => ACTIVE.includes(r.status) },
  { id: 'completed', label: 'Completed', match: (r) => r.status === 'completed' },
  { id: 'closed', label: 'Rejected & cancelled', match: (r) => CLOSED.includes(r.status) },
  { id: 'all', label: 'All', match: () => true },
];

const statusMessage = (ride) => {
  switch (ride.status) {
    case 'awaiting_admin':
      return ride.requiresPMApproval
        ? 'Waiting for approval. Trips over 15 km are also reviewed by the Project Manager.'
        : 'Waiting for the Administrator to approve.';
    case 'awaiting_pm':
      return 'Waiting for the Project Manager to approve.';
    case 'approved':
    case 'pm_approved':
      return 'Approved. A vehicle and driver will be assigned soon.';
    case 'assigned':
      return 'Your vehicle and driver are confirmed.';
    case 'in_progress':
      return 'Your ride is in progress.';
    case 'completed':
      return 'Ride completed.';
    case 'rejected':
      return ride.rejectedBy?.reason ? `Rejected: ${ride.rejectedBy.reason}` : 'This request was rejected.';
    case 'cancelled':
      return 'You cancelled this request.';
    default:
      return 'Your request is being processed.';
  }
};

const RideItem = ({ ride, onCancel, onDelete }) => {
  const canCancel = PENDING.includes(ride.status);
  const canDelete = [...PENDING, ...CLOSED].includes(ride.status);
  const rejected = ride.status === 'rejected';

  return (
    <article className="card card-hover !p-0 overflow-hidden">
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-gray-900">Ride {formatRideId(ride.rideId)}</h3>
            <span className="text-xs text-muted">{RIDE_TYPE_LABELS[ride.rideType]}</span>
          </div>
          <StatusBadge status={ride.status} />
        </div>

        <p className={`mt-2 text-sm flex items-start gap-1.5 ${rejected ? 'text-red-700' : 'text-muted'}`}>
          {rejected && <FiAlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />}
          {statusMessage(ride)}
        </p>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <span className="inline-flex items-center gap-1.5 font-semibold text-gray-900">
            <FiCalendar className="w-4 h-4 text-accent" />{formatDate(ride.scheduledDate, 'EEE, d MMM')}
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-gray-900">
            <FiClock className="w-4 h-4 text-accent" />{formatTimeRange(ride)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted">
            <FiNavigation className="w-4 h-4" />{formatDistance(ride.calculatedDistance)}
          </span>
        </div>

        <div className="mt-3 grid md:grid-cols-2 gap-2 text-sm">
          <p className="flex gap-2 min-w-0"><FiMapPin className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" /><span className="truncate text-gray-700" title={ride.pickupLocation?.address}>{ride.pickupLocation?.address}</span></p>
          <p className="flex gap-2 min-w-0"><FiNavigation className="w-4 h-4 mt-0.5 text-red-500 flex-shrink-0" /><span className="truncate text-gray-700" title={ride.destinationLocation?.address}>{ride.destinationLocation?.address}</span></p>
        </div>

        {ride.assignedDriver && (
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl bg-surface-muted border border-default px-3.5 py-3 text-sm">
            <span className="inline-flex items-center gap-2 font-medium text-gray-900"><FiTruck className="w-4 h-4 text-accent" />{ride.assignedVehicle?.vehicleNumber}</span>
            <span className="inline-flex items-center gap-2 font-medium text-gray-900"><FiUser className="w-4 h-4 text-accent" />{ride.assignedDriver.name}</span>
            {ride.assignedDriver.phone && (
              <a href={`tel:${ride.assignedDriver.phone}`} className="inline-flex items-center gap-2 text-accent font-medium"><FiPhone className="w-4 h-4" />{ride.assignedDriver.phone}</a>
            )}
          </div>
        )}
      </div>

      {(canCancel || canDelete) && (
        <div className="flex border-t border-default">
          {canCancel && (
            <button type="button" onClick={() => onCancel(ride)} className="flex-1 inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold text-amber-700 hover:bg-amber-50 transition-colors">
              <FiXCircle className="w-4 h-4" /> Cancel request
            </button>
          )}
          {canCancel && canDelete && <span className="w-px bg-[var(--border)]" />}
          {canDelete && (
            <button type="button" onClick={() => onDelete(ride)} className="flex-1 inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors">
              <FiTrash2 className="w-4 h-4" /> Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
};

const UserDashboard = () => {
  const [stats, setStats] = useState({ totalRides: 0, completedRides: 0, pendingRides: 0, totalDistance: 0 });
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showRideModal, setShowRideModal] = useState(false);
  const [filter, setFilter] = useState('active');
  const [confirm, setConfirm] = useState(null); // { type: 'cancel' | 'delete', ride }
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = useCallback(async (quiet = false) => {
    quiet ? setRefreshing(true) : setLoading(true);
    const [statsRes, ridesRes] = await Promise.allSettled([ridesAPI.getMyStats(), ridesAPI.getAll({ limit: 50 })]);
    if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.stats);
    if (ridesRes.status === 'fulfilled') setRides(ridesRes.value.data.rides);
    else toast.error('Could not load your rides. Please try again.');
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f.id, rides.filter(f.match).length])),
    [rides]
  );
  const visible = useMemo(() => rides.filter(FILTERS.find((f) => f.id === filter).match), [rides, filter]);

  const runConfirm = async () => {
    if (!confirm) return;
    setActionLoading(true);
    try {
      if (confirm.type === 'cancel') {
        await ridesAPI.cancel(confirm.ride._id);
        toast.success(`Ride ${formatRideId(confirm.ride.rideId)} cancelled`);
      } else {
        await ridesAPI.delete(confirm.ride._id);
        toast.success(`Ride ${formatRideId(confirm.ride.rideId)} deleted`);
      }
      setConfirm(null);
      fetchData(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">My rides</h1>
          <p className="page-subtitle">Request rides and follow their approval and assignment.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => fetchData(true)} disabled={refreshing} className="btn btn-outline" aria-label="Refresh">
            <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button type="button" onClick={() => setShowRideModal(true)} className="btn btn-primary">
            <FiPlus className="w-4 h-4" /> Request a ride
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard loading={loading} title="Total requests" value={stats.totalRides} icon={FiTruck} iconBgColor="bg-primary-50" iconColor="text-primary-600" />
        <StatCard loading={loading} title="In progress" value={stats.pendingRides} subtitle="pending or upcoming" icon={FiClock} iconBgColor="bg-amber-50" iconColor="text-amber-600" />
        <StatCard loading={loading} title="Completed" value={stats.completedRides} icon={FiCheckCircle} iconBgColor="bg-green-50" iconColor="text-green-600" />
        <StatCard loading={loading} title="Distance travelled" value={`${stats.totalDistance} km`} icon={FiNavigation} iconBgColor="bg-teal-50" iconColor="text-teal-600" />
      </div>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1" role="tablist" aria-label="Filter rides">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`chip ${filter === f.id ? 'chip-active' : ''}`}
          >
            {f.label}
            <span className="opacity-70 tabular">{counts[f.id] ?? 0}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonList rows={3} />
      ) : visible.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FiTruck}
            title={rides.length ? 'No rides in this view' : 'No rides yet'}
            description={rides.length ? 'Try another filter.' : 'Request your first ride. It takes about a minute.'}
            actionLabel={rides.length ? undefined : 'Request a ride'}
            onAction={() => setShowRideModal(true)}
          />
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {visible.map((ride) => (
              <motion.div key={ride._id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <RideItem
                  ride={ride}
                  onCancel={(r) => setConfirm({ type: 'cancel', ride: r })}
                  onDelete={(r) => setConfirm({ type: 'delete', ride: r })}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <RideRequestForm
        isOpen={showRideModal}
        onClose={() => setShowRideModal(false)}
        onSuccess={() => {
          setShowRideModal(false);
          setFilter('active');
          fetchData(true);
        }}
      />

      <ConfirmDialog
        isOpen={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={runConfirm}
        loading={actionLoading}
        type={confirm?.type === 'delete' ? 'danger' : 'warning'}
        title={confirm?.type === 'delete' ? 'Delete this request?' : 'Cancel this request?'}
        message={
          confirm?.type === 'delete'
            ? 'It will be permanently removed. This cannot be undone.'
            : 'It will be marked as cancelled and won’t be approved.'
        }
        confirmText={confirm?.type === 'delete' ? 'Delete' : 'Cancel request'}
        cancelText={confirm?.type === 'delete' ? 'Keep it' : 'Keep request'}
      />
    </div>
  );
};

export default UserDashboard;
