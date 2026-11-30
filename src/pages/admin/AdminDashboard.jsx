import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiClock, FiActivity, FiUsers, FiTruck, FiCheckCircle, FiNavigation, FiRefreshCw, FiPlus, FiUserPlus, FiBarChart2, FiArchive, FiUser } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { reportsAPI } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import UserForm from '../../components/admin/UserFormModal';
import RideRequestForm from '../../components/rides/RideRequestForm';
import RideManagementTab from '../../components/admin/tabs/RideManagementTab';
import LiveTrackingTab from '../../components/admin/tabs/LiveTrackingTab';
import UserManagementTab from '../../components/admin/tabs/UserManagementTab';
import DriverManagementTab from '../../components/admin/tabs/DriverManagementTab';
import VehicleManagementTab from '../../components/admin/tabs/VehicleManagementTab';
import VehicleMileageTab from '../../components/admin/tabs/VehicleMileageTab';
import HistoryTab from '../../components/admin/tabs/HistoryTab';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'rides', label: 'Rides', icon: FiActivity, component: RideManagementTab },
  { id: 'vehicles', label: 'Vehicles', icon: FiTruck, component: VehicleManagementTab },
  { id: 'drivers', label: 'Drivers', icon: FiUser, component: DriverManagementTab },
  { id: 'users', label: 'Users', icon: FiUsers, component: UserManagementTab },
  { id: 'mileage', label: 'Mileage', icon: FiBarChart2, component: VehicleMileageTab },
  { id: 'tracking', label: 'Live tracking', icon: FiNavigation, component: LiveTrackingTab },
  { id: 'history', label: 'History', icon: FiArchive, component: HistoryTab },
];

const EMPTY_STATS = {
  pendingApprovals: 0,
  liveRides: 0,
  activeRides: 0,
  completedToday: 0,
  totalDrivers: 0,
  availableDrivers: 0,
  totalVehicles: 0,
  availableVehicles: 0,
  activeVehicles: 0,
  monthlyMileage: 0,
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = TABS.some((t) => t.id === searchParams.get('tab')) ? searchParams.get('tab') : 'rides';
  const setActiveTab = (id) => setSearchParams(id === 'rides' ? {} : { tab: id }, { replace: true });

  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [showRideModal, setShowRideModal] = useState(false);

  const fetchStats = useCallback(async (quiet = false) => {
    quiet ? setRefreshing(true) : setLoading(true);
    try {
      const { data } = await reportsAPI.getDashboardStats();
      const s = data.stats;
      setStats({
        pendingApprovals: s.pendingApprovals || 0,
        liveRides: s.liveRides || 0,
        activeRides: s.activeRides || 0,
        completedToday: s.completedToday || 0,
        totalDrivers: s.drivers?.total || 0,
        availableDrivers: s.drivers?.available || 0,
        totalVehicles: s.vehicles?.total || 0,
        availableVehicles: s.vehicles?.available || 0,
        activeVehicles: s.vehicles?.active || 0,
        monthlyMileage: s.monthlyMileage || 0,
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load dashboard statistics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(() => fetchStats(true), 60000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  const ActiveComponent = TABS.find((t) => t.id === activeTab)?.component || RideManagementTab;
  const badgeFor = (id) => (id === 'rides' ? stats.pendingApprovals : id === 'tracking' ? stats.liveRides : 0);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <p className="eyebrow">{user?.role === 'project_manager' ? 'Project Manager' : 'Administrator'}</p>
          <h1 className="page-title">Operations</h1>
          <p className="page-subtitle">Approve requests, assign vehicles and drivers, and manage your fleet.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => fetchStats(true)} disabled={refreshing} className="btn btn-outline" aria-label="Refresh statistics">
            <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button type="button" onClick={() => setShowCreateUser(true)} className="btn btn-outline">
            <FiUserPlus className="w-4 h-4" />
            New user
          </button>
          <button type="button" onClick={() => setShowRideModal(true)} className="btn btn-primary">
            <FiPlus className="w-4 h-4" />
            Request ride
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-6 gap-3 md:gap-4">
        <StatCard loading={loading} title="Pending approval" value={stats.pendingApprovals} icon={FiClock} iconBgColor="bg-amber-50" iconColor="text-amber-600" onClick={() => setActiveTab('rides')} />
        <StatCard loading={loading} title="On the road now" value={stats.liveRides} subtitle={`${stats.activeRides} upcoming`} icon={FiActivity} iconBgColor="bg-primary-50" iconColor="text-primary-600" onClick={() => setActiveTab('rides')} />
        <StatCard loading={loading} title="Completed today" value={stats.completedToday} icon={FiCheckCircle} iconBgColor="bg-green-50" iconColor="text-green-600" onClick={() => setActiveTab('history')} />
        <StatCard loading={loading} title="Vehicles free now" value={stats.availableVehicles} subtitle={`of ${stats.activeVehicles} in service`} icon={FiTruck} iconBgColor="bg-teal-50" iconColor="text-teal-600" onClick={() => setActiveTab('vehicles')} />
        <StatCard loading={loading} title="Drivers free now" value={stats.availableDrivers} subtitle={`of ${stats.totalDrivers} drivers`} icon={FiUsers} iconBgColor="bg-blue-50" iconColor="text-blue-600" onClick={() => setActiveTab('drivers')} />
        <StatCard loading={loading} title="Mileage this month" value={`${Math.round(stats.monthlyMileage).toLocaleString()} km`} subtitle="from completed rides" icon={FiBarChart2} iconBgColor="bg-gray-100" iconColor="text-gray-600" onClick={() => setActiveTab('mileage')} />
      </div>

      <div className="card !p-0">
        <nav className="tabs px-2 sm:px-4" role="tablist" aria-label="Operations sections">
          {TABS.map((tab) => {
            const badge = badgeFor(tab.id);
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`tab ${active ? 'tab-active' : ''}`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {badge > 0 && <span className="tab-count">{badge}</span>}
              </button>
            );
          })}
        </nav>
        <div className="p-4 md:p-6" role="tabpanel">
          <ActiveComponent />
        </div>
      </div>

      <UserForm
        isOpen={showCreateUser}
        onClose={() => setShowCreateUser(false)}
        onSuccess={() => setShowCreateUser(false)}
      />

      <RideRequestForm
        isOpen={showRideModal}
        onClose={() => setShowRideModal(false)}
        onSuccess={() => {
          setShowRideModal(false);
          fetchStats(true);
        }}
      />
    </div>
  );
};

export default AdminDashboard;
