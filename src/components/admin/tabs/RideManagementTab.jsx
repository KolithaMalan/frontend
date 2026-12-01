import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FiRefreshCw, FiCheck, FiX, FiTruck, FiUser, FiMap, FiCheckCircle, FiAlertTriangle, FiInbox,
} from 'react-icons/fi';
import { ridesAPI } from '../../../services/api';
import { SkeletonList } from '../../common/Loader';
import EmptyState from '../../common/EmptyState';
import StatusBadge from '../../common/StatusBadge';
import Modal from '../../common/Modal';
import ConfirmDialog from '../../common/ConfirmDialog';
import AssignmentForm from '../AssignmentForm';
import MapComponent from '../../maps/MapComponent';
import { formatDate, formatTimeRange, formatDistance, formatAddress } from '../../../utils/formatters';
import { DASHBOARD_VISIBLE_DAYS, PM_APPROVAL_THRESHOLD_KM, RIDE_TYPE_LABELS } from '../../../utils/constants';
import toast from 'react-hot-toast';

/** Which step a request is at, from the admin's point of view */
const stageOf = (ride) => {
  if (ride.status === 'awaiting_admin') return 'approve';
  if (ride.status === 'approved' || ride.status === 'pm_approved') return 'assign';
  return 'assigned'; // assigned / in_progress
};

/** Fresh request: arrived in the last 24 hours and nobody has approved or rejected it yet */
const NEW_WINDOW_MS = 24 * 60 * 60 * 1000;
const isNewRequest = (ride) =>
  ride.status === 'awaiting_admin' && ride.createdAt && Date.now() - new Date(ride.createdAt).getTime() < NEW_WINDOW_MS;

const FILTERS = [
  { id: 'all', label: 'All open' },
  { id: 'new', label: 'New' },
  { id: 'approve', label: 'Needs approval' },
  { id: 'assign', label: 'Needs vehicle & driver' },
  { id: 'assigned', label: 'Assigned' },
];

/** Column sizes for the request list (desktop). Shared by the header and every row so
 *  they line up; fractions make the table stretch and shrink with the screen. */
const LIST_COLUMNS = 'xl:grid-cols-[minmax(11rem,1.1fr)_minmax(12rem,3fr)_minmax(8rem,1fr)_minmax(15rem,1.25fr)]';

const byStart = (a, b) => new Date(a.scheduledStart || a.scheduledDate) - new Date(b.scheduledStart || b.scheduledDate);

/** One request in the list. The action buttons change with the request's stage. */
const RequestRow = ({ ride, onApprove, onReject, onAssign, onReassign, onComplete, onViewMap }) => {
  const stage = stageOf(ride);
  const fresh = isNewRequest(ride);
  const isLong = ride.calculatedDistance > PM_APPROVAL_THRESHOLD_KM;

  return (
    <li
      className={`px-4 py-4 sm:px-5 transition-colors border-l-4 ${
        fresh ? 'bg-blue-50 border-l-primary-500 hover:bg-blue-100' : 'border-l-transparent hover:bg-surface-muted'
      }`}
    >
      <div className={`flex flex-col gap-3 xl:grid xl:items-center xl:gap-4 2xl:gap-6 ${LIST_COLUMNS}`}>
        {/* When + who */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-gray-900 tabular">#{ride.rideId}</span>
            {fresh && <span className="badge bg-primary-500 text-white">New</span>}
            <StatusBadge status={ride.status} />
          </div>
          <p className="mt-1 text-sm text-gray-900 tabular">
            {formatDate(ride.scheduledDate, 'EEE d MMM')} · {formatTimeRange(ride)}
          </p>
          {/* Requester, highlighted in yellow */}
          <p className="mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded px-1.5 py-0.5 bg-yellow-100 text-yellow-900 text-xs font-semibold" title="Requested by">
            <FiUser className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{ride.requester?.name || 'Unknown requester'}</span>
          </p>
        </div>

        {/* Where */}
        <div className="min-w-0 text-sm">
          {/* Route, highlighted in light blue */}
          <div className="rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1.5 space-y-0.5">
            <p className="flex items-start gap-2 min-w-0">
              <span className="w-9 flex-shrink-0 pt-0.5 text-[0.7rem] font-bold uppercase tracking-wide text-sky-700">From</span>
              <span className="line-clamp-2 break-words font-medium text-gray-900" title={ride.pickupLocation?.address}>{formatAddress(ride.pickupLocation?.address, 120)}</span>
            </p>
            <p className="flex items-start gap-2 min-w-0">
              <span className="w-9 flex-shrink-0 pt-0.5 text-[0.7rem] font-bold uppercase tracking-wide text-sky-700">To</span>
              <span className="line-clamp-2 break-words font-medium text-gray-900" title={ride.destinationLocation?.address}>{formatAddress(ride.destinationLocation?.address, 120)}</span>
            </p>
          </div>
          <p className="mt-1 text-xs text-muted">
            {formatDistance(ride.calculatedDistance)} · {RIDE_TYPE_LABELS[ride.rideType] || ride.rideType}
            {isLong && stage === 'approve' && (
              <span className="ml-2 inline-flex items-center gap-1 text-amber-700"><FiAlertTriangle className="w-3 h-3" />Over {PM_APPROVAL_THRESHOLD_KM} km, note required</span>
            )}
          </p>
        </div>

        {/* Vehicle + driver (once assigned) */}
        <div className="min-w-0 text-sm">
          {stage === 'assigned' ? (
            <>
              <p className="flex items-center gap-2 text-gray-900 min-w-0"><FiTruck className="w-3.5 h-3.5 text-subtle flex-shrink-0" /><span className="truncate">{ride.assignedVehicle?.vehicleNumber || '—'}</span></p>
              <p className="flex items-center gap-2 text-gray-700 min-w-0"><FiUser className="w-3.5 h-3.5 text-subtle flex-shrink-0" /><span className="truncate">{ride.assignedDriver?.name || '—'}</span></p>
            </>
          ) : (
            <p className="text-xs text-subtle">{stage === 'assign' ? 'Approved, no vehicle yet' : 'Not approved yet'}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 xl:justify-end">
          <button type="button" onClick={() => onViewMap(ride)} className="btn btn-ghost btn-sm btn-icon" aria-label={`View route for ride ${ride.rideId}`} title="View route">
            <FiMap className="w-4 h-4" />
          </button>
          {stage === 'approve' && (
            <>
              <button type="button" onClick={() => onReject(ride)} className="btn btn-outline btn-sm"><FiX className="w-4 h-4" />Reject</button>
              <button type="button" onClick={() => onApprove(ride)} className="btn btn-success btn-sm"><FiCheck className="w-4 h-4" />Approve</button>
            </>
          )}
          {stage === 'assign' && (
            <button type="button" onClick={() => onAssign(ride)} className="btn btn-primary btn-sm"><FiTruck className="w-4 h-4" />Assign vehicle & driver</button>
          )}
          {stage === 'assigned' && (
            <>
              <button type="button" onClick={() => onReassign(ride)} className="btn btn-outline btn-sm"><FiRefreshCw className="w-4 h-4" />Reassign</button>
              <button type="button" onClick={() => onComplete(ride)} className="btn btn-outline btn-sm"><FiCheckCircle className="w-4 h-4 text-green-600" />Complete</button>
            </>
          )}
        </div>
      </div>
    </li>
  );
};

const RideManagementTab = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [rides, setRides] = useState([]);
  const [filter, setFilter] = useState('all');

  const [assignRide, setAssignRide] = useState(null);
  const [isReassigning, setIsReassigning] = useState(false);
  const [mapRide, setMapRide] = useState(null);

  // approve / reject / complete dialogs
  const [approveRide, setApproveRide] = useState(null);
  const [approveNote, setApproveNote] = useState('');
  const [rejectRide, setRejectRide] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [completeRide, setCompleteRide] = useState(null);
  const [dialogError, setDialogError] = useState('');
  const [busy, setBusy] = useState(false);

  const fetchData = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      const [awaitingRes, readyRes, assignedRes, inProgressRes] = await Promise.all([
        ridesAPI.getAwaitingAdmin(),
        ridesAPI.getReadyForAssignment(),
        ridesAPI.getAll({ status: 'assigned', limit: 200 }),
        ridesAPI.getAll({ status: 'in_progress', limit: 200 }), // rides started before this update
      ]);
      const all = [...awaitingRes.data.rides, ...readyRes.data.rides, ...assignedRes.data.rides, ...inProgressRes.data.rides];
      const unique = [...new Map(all.map((r) => [r._id, r])).values()];
      setRides(unique.sort(byStart));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load rides. Check your connection and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(false), 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const counts = useMemo(() => {
    const c = { all: rides.length, new: 0, approve: 0, assign: 0, assigned: 0 };
    rides.forEach((r) => {
      c[stageOf(r)] += 1;
      if (isNewRequest(r)) c.new += 1;
    });
    return c;
  }, [rides]);

  const visible =
    filter === 'all' ? rides
      : filter === 'new' ? rides.filter(isNewRequest)
        : rides.filter((r) => stageOf(r) === filter);

  const closeDialogs = () => {
    setApproveRide(null); setApproveNote('');
    setRejectRide(null); setRejectReason('');
    setCompleteRide(null);
    setDialogError('');
  };

  // Update one row in place so its next button shows straight away
  const patchRide = (id, changes) => setRides((list) => list.map((r) => (r._id === id ? { ...r, ...changes } : r)));

  const submitApprove = async () => {
    const ride = approveRide;
    const needsNote = ride.calculatedDistance > PM_APPROVAL_THRESHOLD_KM;
    if (needsNote && !approveNote.trim()) {
      setDialogError(`A note is required for rides over ${PM_APPROVAL_THRESHOLD_KM} km.`);
      return;
    }
    setBusy(true);
    try {
      await ridesAPI.adminApprove(ride._id, approveNote.trim());
      patchRide(ride._id, { status: 'approved' });
      toast.success(`Ride #${ride.rideId} approved. Now assign a vehicle and driver.`);
      closeDialogs();
      fetchData(false);
    } catch (error) {
      setDialogError(error.response?.data?.message || 'Could not approve the ride');
    } finally {
      setBusy(false);
    }
  };

  const submitReject = async () => {
    const ride = rejectRide;
    if (rejectReason.trim().length < 10) {
      setDialogError('Please give a reason of at least 10 characters. The requester will see it.');
      return;
    }
    setBusy(true);
    try {
      await ridesAPI.adminReject(ride._id, rejectReason.trim());
      setRides((list) => list.filter((r) => r._id !== ride._id));
      toast.success(`Ride #${ride.rideId} rejected. The requester has been notified.`);
      closeDialogs();
    } catch (error) {
      setDialogError(error.response?.data?.message || 'Could not reject the ride');
    } finally {
      setBusy(false);
    }
  };

  const submitComplete = async () => {
    const ride = completeRide;
    setBusy(true);
    try {
      const res = await ridesAPI.complete(ride._id);
      setRides((list) => list.filter((r) => r._id !== ride._id));
      toast.success(`Ride #${ride.rideId} completed · ${formatDistance(res.data.actualDistance)} added to ${ride.assignedVehicle?.vehicleNumber || 'the vehicle'}`);
      closeDialogs();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not complete the ride');
    } finally {
      setBusy(false);
    }
  };

  const openAssign = (ride, reassign = false) => {
    setAssignRide(ride);
    setIsReassigning(reassign);
  };

  if (loading) return <SkeletonList rows={5} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1" role="tablist" aria-label="Filter requests">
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
              <span className="tabular text-xs opacity-80">{counts[f.id]}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => fetchData(false)} disabled={refreshing} className="btn btn-outline btn-sm self-start md:self-auto">
          <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="rounded-lg border border-default bg-surface overflow-hidden">
        {/* Column headings (desktop) */}
        <div className={`hidden xl:grid items-center gap-4 2xl:gap-6 px-5 py-2.5 bg-surface-muted border-b border-default text-xs font-semibold uppercase tracking-wide text-subtle ${LIST_COLUMNS}`}>
          <span>Request</span>
          <span>Route</span>
          <span>Vehicle & driver</span>
          <span className="text-right">Action</span>
        </div>

        {visible.length ? (
          <ul className="divide-y divide-[var(--border)]">
            {visible.map((ride) => (
              <RequestRow
                key={ride._id}
                ride={ride}
                onApprove={(r) => { closeDialogs(); setApproveRide(r); }}
                onReject={(r) => { closeDialogs(); setRejectRide(r); }}
                onAssign={(r) => openAssign(r, false)}
                onReassign={(r) => openAssign(r, true)}
                onComplete={(r) => { closeDialogs(); setCompleteRide(r); }}
                onViewMap={setMapRide}
              />
            ))}
          </ul>
        ) : (
          <EmptyState
            compact
            icon={filter === 'all' ? FiInbox : FiCheckCircle}
            title={filter === 'all' ? 'No open requests' : 'Nothing here'}
            description={filter === 'all' ? 'New ride requests will appear here.' : 'No requests are at this step right now.'}
          />
        )}
      </div>

      <p className="text-xs text-muted">
        Blue rows are new requests from the last 24 hours that still need approval. Showing requests from the last {DASHBOARD_VISIBLE_DAYS} days. Completed and older requests are in History and still count in reports.
      </p>

      {/* Approve */}
      <Modal isOpen={!!approveRide} onClose={closeDialogs} title={`Approve ride #${approveRide?.rideId}`} size="sm">
        {approveRide && (
          <div className="p-5 space-y-4">
            <p className="text-sm text-muted">
              {formatDate(approveRide.scheduledDate, 'EEE d MMM')} · {formatTimeRange(approveRide)} · {formatDistance(approveRide.calculatedDistance)}
            </p>
            <div>
              <label htmlFor="approve-note" className="label">
                Note {approveRide.calculatedDistance > PM_APPROVAL_THRESHOLD_KM ? <span className="text-red-500">*</span> : <span className="font-normal text-muted">(optional)</span>}
              </label>
              <textarea id="approve-note" data-autofocus rows={3} className="textarea" value={approveNote} onChange={(e) => { setApproveNote(e.target.value); setDialogError(''); }} placeholder="e.g. Approved for client meeting" />
              {dialogError && <p className="field-error">{dialogError}</p>}
            </div>
            <p className="text-xs text-muted">After approving, use “Assign vehicle & driver” on the same row.</p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={closeDialogs} className="btn btn-outline">Cancel</button>
              <button type="button" onClick={submitApprove} disabled={busy} className="btn btn-success"><FiCheck className="w-4 h-4" />{busy ? 'Approving...' : 'Approve'}</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject */}
      <Modal isOpen={!!rejectRide} onClose={closeDialogs} title={`Reject ride #${rejectRide?.rideId}`} size="sm">
        {rejectRide && (
          <div className="p-5 space-y-4">
            <div>
              <label htmlFor="reject-reason" className="label">Reason <span className="text-red-500">*</span></label>
              <textarea id="reject-reason" data-autofocus rows={3} className="textarea" value={rejectReason} onChange={(e) => { setRejectReason(e.target.value); setDialogError(''); }} placeholder="The requester will see this" />
              {dialogError && <p className="field-error">{dialogError}</p>}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={closeDialogs} className="btn btn-outline">Cancel</button>
              <button type="button" onClick={submitReject} disabled={busy} className="btn btn-danger"><FiX className="w-4 h-4" />{busy ? 'Rejecting...' : 'Reject ride'}</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Complete */}
      <ConfirmDialog
        isOpen={!!completeRide}
        onClose={closeDialogs}
        onConfirm={submitComplete}
        type="success"
        title={`Complete ride #${completeRide?.rideId}?`}
        message={`${formatDistance(completeRide?.calculatedDistance)} will be added to ${completeRide?.assignedVehicle?.vehicleNumber || 'the vehicle'}'s mileage and the requester will be notified.`}
        confirmText="Mark completed"
        loading={busy}
      />

      <AssignmentForm
        ride={assignRide}
        isOpen={!!assignRide}
        onClose={() => { setAssignRide(null); setIsReassigning(false); }}
        onSuccess={() => fetchData(false)}
        isReassign={isReassigning}
      />

      <Modal isOpen={!!mapRide} onClose={() => setMapRide(null)} title={`Ride #${mapRide?.rideId} route`} size="lg">
        <div className="p-4">
          <MapComponent pickup={mapRide?.pickupLocation} destination={mapRide?.destinationLocation} height="400px" />
        </div>
      </Modal>
    </div>
  );
};

export default RideManagementTab;
