import { useCallback, useEffect, useMemo, useState } from 'react';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiUsers, FiRefreshCw, FiPhone, FiRotateCcw } from 'react-icons/fi';
import { driversAPI } from '../../../services/api';
import { SkeletonList } from '../../common/Loader';
import EmptyState from '../../common/EmptyState';
import StatusBadge from '../../common/StatusBadge';
import ConfirmDialog from '../../common/ConfirmDialog';
import DriverFormModal from '../DriverFormModal';
import { formatPhone, formatDistance } from '../../../utils/formatters';
import { getInitials } from '../../../utils/helpers';
import toast from 'react-hot-toast';

const DriverManagementTab = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [removeLoading, setRemoveLoading] = useState(false);

  const load = useCallback(async (quiet = false) => {
    quiet ? setRefreshing(true) : setLoading(true);
    try {
      const res = await driversAPI.getAll({ includeInactive: showInactive ? 'true' : undefined });
      setDrivers(res.data.drivers || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load drivers');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showInactive]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return drivers;
    return drivers.filter((d) => [d.name, d.phone, d.email].some((v) => v?.toLowerCase().includes(q)));
  }, [drivers, search]);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const confirmRemove = async () => {
    if (!removing) return;
    setRemoveLoading(true);
    try {
      await driversAPI.delete(removing._id);
      toast.success(`${removing.name} removed`);
      setRemoving(null);
      load(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not remove the driver');
    } finally {
      setRemoveLoading(false);
    }
  };

  const reactivate = async (driver) => {
    try {
      await driversAPI.update(driver._id, { isActive: true });
      toast.success(`${driver.name} is active again`);
      load(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not reactivate the driver');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone or email"
              className="input pl-9"
              aria-label="Search drivers"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-muted cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="w-4 h-4 rounded accent-[var(--accent)]"
            />
            Show removed drivers
          </label>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => load(true)} disabled={refreshing} className="btn btn-outline">
            <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button type="button" onClick={openAdd} className="btn btn-primary">
            <FiPlus className="w-4 h-4" />
            Add driver
          </button>
        </div>
      </div>

      {loading ? (
        <SkeletonList rows={3} />
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FiUsers}
            title={search ? 'No drivers match your search' : 'No drivers yet'}
            description={search ? 'Try a different name or phone number.' : 'Add your drivers so they can be assigned to rides.'}
            actionLabel={search ? undefined : 'Add driver'}
            onAction={openAdd}
          />
        </div>
      ) : (
        <>
          {/* Table on larger screens */}
          <div className="hidden md:block table-container">
            <table className="table">
              <thead className="table-header">
                <tr>
                  <th>Driver</th>
                  <th>Phone</th>
                  <th>Licence</th>
                  <th>Completed rides</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {filtered.map((d) => (
                  <tr key={d._id} className="table-row-hover">
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-accent-soft text-accent text-sm font-bold flex items-center justify-center">
                          {getInitials(d.name)}
                        </span>
                        <div>
                          <p className="font-semibold text-gray-900">{d.name}</p>
                          <p className="text-xs text-muted">{d.email || 'No email'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="tabular">{formatPhone(d.phone)}</td>
                    <td className="text-muted">{d.licenseNumber || '—'}</td>
                    <td className="tabular">
                      {d.totalRides || 0} <span className="text-muted">· {formatDistance(d.totalDistance || 0)}</span>
                    </td>
                    <td>
                      <StatusBadge type="driver" status={d.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        {d.isActive ? (
                          <>
                            <button type="button" onClick={() => { setEditing(d); setFormOpen(true); }} className="btn btn-ghost btn-icon" aria-label={`Edit ${d.name}`} title="Edit">
                              <FiEdit2 className="w-4 h-4" />
                            </button>
                            <button type="button" onClick={() => setRemoving(d)} className="btn btn-ghost btn-icon hover:!text-red-600" aria-label={`Remove ${d.name}`} title="Remove">
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button type="button" onClick={() => reactivate(d)} className="btn btn-outline btn-sm">
                            <FiRotateCcw className="w-3.5 h-3.5" /> Reactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards on phones */}
          <div className="md:hidden space-y-3">
            {filtered.map((d) => (
              <div key={d._id} className="card !p-4">
                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-full bg-accent-soft text-accent text-sm font-bold flex items-center justify-center flex-shrink-0">
                    {getInitials(d.name)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-gray-900 truncate">{d.name}</p>
                      <StatusBadge type="driver" status={d.isActive ? 'active' : 'inactive'} />
                    </div>
                    <a href={`tel:${d.phone}`} className="mt-1 inline-flex items-center gap-1.5 text-sm text-accent">
                      <FiPhone className="w-3.5 h-3.5" /> {formatPhone(d.phone)}
                    </a>
                    <p className="text-xs text-muted mt-1">{d.totalRides || 0} completed rides · {formatDistance(d.totalDistance || 0)}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  {d.isActive ? (
                    <>
                      <button type="button" onClick={() => { setEditing(d); setFormOpen(true); }} className="btn btn-outline btn-sm flex-1">
                        <FiEdit2 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button type="button" onClick={() => setRemoving(d)} className="btn btn-outline btn-sm flex-1 !text-red-600">
                        <FiTrash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => reactivate(d)} className="btn btn-outline btn-sm flex-1">
                      <FiRotateCcw className="w-3.5 h-3.5" /> Reactivate
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <DriverFormModal
        isOpen={formOpen}
        driver={editing}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSuccess={() => load(true)}
      />

      <ConfirmDialog
        isOpen={!!removing}
        onClose={() => setRemoving(null)}
        onConfirm={confirmRemove}
        type="danger"
        title={`Remove ${removing?.name || 'driver'}?`}
        message="They won't be available for new assignments. Past rides keep their name. Drivers with upcoming bookings must be reassigned first."
        confirmText="Remove driver"
        loading={removeLoading}
      />
    </div>
  );
};

export default DriverManagementTab;
