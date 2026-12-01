import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiRefreshCw, FiPlus, FiInbox, FiClock, FiList, FiBarChart2, FiCheckCircle, FiNavigation, FiActivity, FiGrid, FiArrowRight } from 'react-icons/fi';
import { ridesAPI, reportsAPI } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import { SkeletonList } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import PMApprovalCard from '../../components/pm/PMApprovalCard';
import PMMapModal from '../../components/pm/PMMapModal';
import PMHistoryList from '../../components/pm/PMHistoryList';
import PMReports from '../../components/pm/PMReports';
import RideRequestForm from '../../components/rides/RideRequestForm';
import { PM_APPROVAL_THRESHOLD_KM } from '../../utils/constants';
import { sortByRideDateDesc } from '../../utils/formatters';
import toast from 'react-hot-toast';

const VIEWS = [
  { id: 'pending', label: 'Approvals', icon: FiClock },
  { id: 'reports', label: 'Reports', icon: FiBarChart2 },
  { id: 'history', label: 'My decisions', icon: FiList },
];

const PMDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeView, setActiveView] = useState('pending');
  const [stats, setStats] = useState({ pendingApprovals: 0, approvedToday: 0, longDistanceRides: 0, totalProcessed: 0 });
  const [pendingRides, setPendingRides] = useState([]);

  const [selectedRide, setSelectedRide] = useState(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [rejecting, setRejecting] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRideForm, setShowRideForm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = useCallback(async (quiet = false) => {
    quiet ? setRefreshing(true) : setLoading(true);
    try {
      const [ridesRes, statsRes] = await Promise.all([ridesAPI.getAwaitingPM(), reportsAPI.getDashboardStats()]);
      setPendingRides(sortByRideDateDesc(ridesRes.data.rides)); // latest ride date on top
      const s = statsRes.data.stats;
      setStats({
        pendingApprovals: s.awaitingPM ?? ridesRes.data.count,
        approvedToday: s.approvedToday || 0,
        longDistanceRides: s.longDistanceRides || 0,
        totalProcessed: s.totalProcessed || 0,
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load approvals');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(true), 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleApprove = async (ride) => {
    setActionLoading(true);
    try {
      await ridesAPI.pmApprove(ride._id);
      toast.success(`Ride #${ride.rideId} approved. It's ready for a vehicle and driver.`);
      fetchData(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not approve the ride');
    } finally {
      setActionLoading(false);
    }
  };

  const confirmReject = async () => {
    if (!rejecting) return;
    setActionLoading(true);
    try {
      await ridesAPI.pmReject(rejecting._id, rejectReason.trim());
      toast.success(`Ride #${rejecting.rideId} rejected. The requester and Administrator have been notified.`);
      setRejecting(null);
      setRejectReason('');
      fetchData(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not reject the ride');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <p className="eyebrow">Project Manager</p>
          <h1 className="page-title">Approvals</h1>
          <p className="page-subtitle">Final approval for trips over {PM_APPROVAL_THRESHOLD_KM} km.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => fetchData(true)} disabled={refreshing} className="btn btn-outline" aria-label="Refresh">
            <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button type="button" onClick={() => setShowRideForm(true)} className="btn btn-primary">
            <FiPlus className="w-4 h-4" /> Request ride
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard loading={loading} title="Waiting for you" value={stats.pendingApprovals} icon={FiClock} iconBgColor="bg-amber-50" iconColor="text-amber-600" onClick={() => setActiveView('pending')} />
        <StatCard loading={loading} title="Approved today" value={stats.approvedToday} icon={FiCheckCircle} iconBgColor="bg-green-50" iconColor="text-green-600" />
        <StatCard loading={loading} title="Long-distance rides" value={stats.longDistanceRides} subtitle="all time" icon={FiNavigation} iconBgColor="bg-blue-50" iconColor="text-blue-600" />
        <StatCard loading={loading} title="Your decisions" value={stats.totalProcessed} subtitle="approved by you" icon={FiActivity} iconBgColor="bg-primary-50" iconColor="text-primary-600" onClick={() => setActiveView('history')} />
      </div>

      <Link to="/admin" className="card card-hover flex items-center gap-4 !py-4 group">
        <span className="stat-icon bg-navy-900 text-white flex-shrink-0"><FiGrid className="w-5 h-5" /></span>
        <span className="flex-1 min-w-0">
          <span className="block font-semibold text-gray-900">Operations</span>
          <span className="block text-sm text-muted">Everything the Administrator manages: all rides, assignments, vehicles, drivers, users and mileage.</span>
        </span>
        <FiArrowRight className="w-5 h-5 text-subtle group-hover:translate-x-0.5 transition-transform" />
      </Link>

      <div className="card !p-0">
        <nav className="tabs px-2 sm:px-4" role="tablist">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={activeView === v.id}
              onClick={() => setActiveView(v.id)}
              className={`tab ${activeView === v.id ? 'tab-active' : ''}`}
            >
              <v.icon className="w-4 h-4" />
              {v.label}
              {v.id === 'pending' && pendingRides.length > 0 && <span className="tab-count">{pendingRides.length}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 md:p-6" role="tabpanel">
          {activeView === 'pending' &&
            (loading ? (
              <SkeletonList rows={2} />
            ) : pendingRides.length ? (
              <div className="space-y-4">
                {pendingRides.map((ride) => (
                  <PMApprovalCard
                    key={ride._id}
                    ride={ride}
                    onApprove={handleApprove}
                    onReject={(r) => setRejecting(r)}
                    onViewMap={(r) => { setSelectedRide(r); setShowMapModal(true); }}
                    loading={actionLoading}
                  />
                ))}
              </div>
            ) : (
              <EmptyState icon={FiInbox} title="You're all caught up" description="Long-distance requests that need your approval will appear here." />
            ))}
          {activeView === 'reports' && <PMReports />}
          {activeView === 'history' && <PMHistoryList />}
        </div>
      </div>

      <PMMapModal
        ride={selectedRide}
        isOpen={showMapModal}
        onClose={() => { setShowMapModal(false); setSelectedRide(null); }}
      />

      <ConfirmDialog
        isOpen={!!rejecting}
        onClose={() => { setRejecting(null); setRejectReason(''); }}
        onConfirm={confirmReject}
        title={`Reject ride #${rejecting?.rideId}?`}
        message="The requester and the Administrator will be notified."
        confirmText="Reject ride"
        type="danger"
        loading={actionLoading}
      >
        <label htmlFor="pm-reject-reason" className="label mt-4">Reason (shared with the requester)</label>
        <textarea
          id="pm-reject-reason"
          rows={3}
          className="textarea"
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="e.g. Please use the shuttle for this route"
          maxLength={300}
        />
      </ConfirmDialog>

      <RideRequestForm
        isOpen={showRideForm}
        onClose={() => setShowRideForm(false)}
        onSuccess={() => { setShowRideForm(false); fetchData(true); }}
      />
    </div>
  );
};

export default PMDashboard;
