import { useCallback, useEffect, useState } from 'react';
import { FiUser, FiTruck, FiCheck, FiAlertCircle, FiMapPin, FiNavigation, FiCalendar, FiClock, FiRefreshCw } from 'react-icons/fi';
import Modal from '../common/Modal';
import { ridesAPI } from '../../services/api';
import { formatDate, formatTimeRange, formatDistance, formatAddress, formatClock } from '../../utils/formatters';
import { RIDE_TYPE_LABELS } from '../../utils/constants';
import toast from 'react-hot-toast';

const busyLabel = (item) => (item.reason === 'maintenance' ? 'Maintenance' : 'Busy');
const busyDetail = (item) =>
  item.conflict ? `Booked #${item.conflict.rideId}, ${formatClock(item.conflict.start)}–${formatClock(item.conflict.end)}` : null;

/** One selectable vehicle or driver. Busy ones are disabled and say why. */
const Choice = ({ selected, item, icon: Icon, title, subtitle, onSelect, isCurrent }) => {
  const disabled = !item.isAvailable;
  return (
    <button
      type="button"
      onClick={() => !disabled && onSelect(item._id)}
      disabled={disabled}
      aria-pressed={selected}
      className={`choice ${selected ? 'choice-selected' : ''}`}
    >
      <span className={`choice-main w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${selected ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
        {selected ? <FiCheck className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
      </span>
      <span className="choice-main flex-1 min-w-0">
        <span className="block text-sm font-semibold text-gray-900 truncate">{title}</span>
        <span className={`block text-xs truncate ${disabled && item.conflict ? 'text-red-600' : 'text-muted'}`}>
          {disabled ? busyDetail(item) || subtitle : subtitle}
        </span>
      </span>
      {disabled ? (
        <span className="badge badge-danger flex-shrink-0">{busyLabel(item)}</span>
      ) : isCurrent ? (
        <span className="badge badge-gray flex-shrink-0">Current</span>
      ) : (
        <span className="badge badge-success flex-shrink-0">Free</span>
      )}
    </button>
  );
};

const AssignmentForm = ({ ride, isOpen, onClose, onSuccess, isReassign = false }) => {
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [error, setError] = useState('');

  const currentDriverId = ride?.assignedDriver?._id || ride?.assignedDriver || '';
  const currentVehicleId = ride?.assignedVehicle?._id || ride?.assignedVehicle || '';

  const loadAvailability = useCallback(async () => {
    if (!ride) return;
    setLoadingData(true);
    setError('');
    try {
      // The backend uses this ride's own start and end time and ignores the ride itself
      const res = await ridesAPI.getAvailability({ rideId: ride._id });
      setDrivers(res.data.drivers || []);
      setVehicles(res.data.vehicles || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load availability. Please try again.');
    } finally {
      setLoadingData(false);
    }
  }, [ride]);

  useEffect(() => {
    if (isOpen && ride) {
      setSelectedDriver(isReassign ? String(currentDriverId) : '');
      setSelectedVehicle(isReassign ? String(currentVehicleId) : '');
      loadAvailability();
    }
  }, [isOpen, ride, isReassign, currentDriverId, currentVehicleId, loadAvailability]);

  const handleClose = () => {
    setSelectedDriver('');
    setSelectedVehicle('');
    setError('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDriver || !selectedVehicle) {
      setError('Choose both a vehicle and a driver.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const data = { driverId: selectedDriver, vehicleId: selectedVehicle };
      if (isReassign) {
        await ridesAPI.reassign(ride._id, data);
        toast.success(`Ride #${ride.rideId} reassigned. Everyone involved has been notified.`);
      } else {
        await ridesAPI.assign(ride._id, data);
        toast.success(`Ride #${ride.rideId} assigned`);
      }
      onSuccess?.();
      handleClose();
    } catch (err) {
      // 409 = someone booked this car/driver for an overlapping time meanwhile
      const message = err.response?.data?.message || 'Could not save the assignment.';
      setError(message);
      if (err.response?.status === 409) loadAvailability();
    } finally {
      setSaving(false);
    }
  };

  if (!ride) return null;

  const freeVehicles = vehicles.filter((v) => v.isAvailable).length;
  const freeDrivers = drivers.filter((d) => d.isAvailable).length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isReassign ? `Reassign ride #${ride.rideId}` : `Assign ride #${ride.rideId}`}
      subtitle="Busy vehicles and drivers are already booked for an overlapping time."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6">
        {/* Ride summary */}
        <div className="rounded-xl border border-default bg-surface-muted p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-gray-900">
              <FiCalendar className="w-4 h-4 text-accent" /> {formatDate(ride.scheduledDate, 'EEE, d MMM yyyy')}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-gray-900">
              <FiClock className="w-4 h-4 text-accent" /> {formatTimeRange(ride)}
            </span>
            <span className="text-muted">{RIDE_TYPE_LABELS[ride.rideType]} · {formatDistance(ride.calculatedDistance)}</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-2 text-sm">
            <p className="flex gap-2 min-w-0"><FiMapPin className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" /><span className="truncate text-gray-700">{formatAddress(ride.pickupLocation?.address, 60)}</span></p>
            <p className="flex gap-2 min-w-0"><FiNavigation className="w-4 h-4 mt-0.5 text-red-500 flex-shrink-0" /><span className="truncate text-gray-700">{formatAddress(ride.destinationLocation?.address, 60)}</span></p>
          </div>
          <p className="text-xs text-muted">Requested by <span className="font-medium text-gray-700">{ride.requester?.name}</span></p>
        </div>

        {loadingData ? (
          <div className="grid sm:grid-cols-2 gap-3" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-16" />)}
          </div>
        ) : (
          <>
            <fieldset>
              <legend className="flex items-center justify-between w-full mb-2">
                <span className="label !mb-0">Vehicle <span className="text-red-500">*</span></span>
                <span className="text-xs text-muted">{freeVehicles} of {vehicles.length} free</span>
              </legend>
              {vehicles.length === 0 ? (
                <p className="text-sm text-muted">No vehicles found. Add one in the Vehicles tab.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {vehicles.map((v) => (
                    <Choice
                      key={v._id}
                      item={v}
                      icon={FiTruck}
                      title={v.vehicleNumber}
                      subtitle={v.type}
                      selected={selectedVehicle === String(v._id)}
                      isCurrent={isReassign && String(v._id) === String(currentVehicleId)}
                      onSelect={(id) => { setSelectedVehicle(String(id)); setError(''); }}
                    />
                  ))}
                </div>
              )}
            </fieldset>

            <fieldset>
              <legend className="flex items-center justify-between w-full mb-2">
                <span className="label !mb-0">Driver <span className="text-red-500">*</span></span>
                <span className="text-xs text-muted">{freeDrivers} of {drivers.length} free</span>
              </legend>
              {drivers.length === 0 ? (
                <p className="text-sm text-muted">No drivers found. Add one in the Drivers tab.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {drivers.map((d) => (
                    <Choice
                      key={d._id}
                      item={d}
                      icon={FiUser}
                      title={d.name}
                      subtitle={d.phone}
                      selected={selectedDriver === String(d._id)}
                      isCurrent={isReassign && String(d._id) === String(currentDriverId)}
                      onSelect={(id) => { setSelectedDriver(String(id)); setError(''); }}
                    />
                  ))}
                </div>
              )}
            </fieldset>
          </>
        )}

        {error && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <FiAlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span className="flex-1">{error}</span>
            {!loadingData && (
              <button type="button" onClick={loadAvailability} className="inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline">
                <FiRefreshCw className="w-3.5 h-3.5" /> Refresh
              </button>
            )}
          </div>
        )}

        {isReassign && (
          <p className="text-xs text-muted">The requester and both drivers are notified when you reassign.</p>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button type="button" onClick={handleClose} className="btn btn-outline">Cancel</button>
          <button type="submit" disabled={saving || loadingData || !selectedDriver || !selectedVehicle} className="btn btn-primary">
            {saving ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <FiCheck className="w-4 h-4" />
            )}
            {saving ? 'Saving...' : isReassign ? 'Save reassignment' : 'Assign vehicle & driver'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AssignmentForm;
