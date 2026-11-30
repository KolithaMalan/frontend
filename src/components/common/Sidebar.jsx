import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiGrid,
  FiTruck,
  FiSettings,
  FiBell,
  FiLogOut,
  FiCheckSquare,
  FiX,
  FiMap,
  FiUser,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/helpers';
import { ROLE_LABELS, ROLES } from '../../utils/constants';

const NAV = {
  [ROLES.USER]: [{ path: '/user', label: 'My rides', icon: FiTruck, end: true }],
  [ROLES.ADMIN]: [
    { path: '/admin', label: 'Operations', icon: FiGrid, end: true },
    { path: '/admin/map', label: 'Map view', icon: FiMap },
  ],
  // The Project Manager outranks the Administrator: approvals plus the full operations panel
  [ROLES.PROJECT_MANAGER]: [
    { path: '/pm', label: 'Approvals', icon: FiCheckSquare, end: true },
    { path: '/admin', label: 'Operations', icon: FiGrid, end: true },
    { path: '/pm/map', label: 'Map view', icon: FiMap },
  ],
};

const ACCOUNT = [
  { path: '/alerts', label: 'Alerts', icon: FiBell },
  { path: '/profile', label: 'Profile', icon: FiUser },
  { path: '/settings', label: 'Settings', icon: FiSettings },
];

const Logo = () => (
  <div className="flex items-center gap-3">
    <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center shadow-[0_6px_16px_-4px_rgb(84_104_255/0.6)]">
      <FiTruck className="w-5 h-5 text-white" />
    </div>
    <div>
      <p className="text-[1.05rem] font-semibold text-white">RideManager</p>
      <p className="text-[0.7rem] text-[#9ca3af] -mt-0.5">Fleet & ride requests</p>
    </div>
  </div>
);

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`;
  const items = NAV[user?.role] || [];

  const content = (
    <div className="flex flex-col h-full bg-navy-900 text-white">
      <div className="h-16 px-5 flex items-center border-b border-white/[0.06]">
        <Logo />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Main">
        <div className="space-y-1">
          <p className="px-3 mb-2 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#9ca3af]">Workspace</p>
          {items.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.end} className={linkClass} onClick={() => onClose?.()}>
              <item.icon className="w-[18px] h-[18px]" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
        <div className="space-y-1">
          <p className="px-3 mb-2 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#9ca3af]">Account</p>
          {ACCOUNT.map((item) => (
            <NavLink key={item.path} to={item.path} className={linkClass} onClick={() => onClose?.()}>
              <item.icon className="w-[18px] h-[18px]" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="p-3 border-t border-white/[0.06]">
        <div className="flex items-center gap-3 px-2 py-2">
          <span className="w-9 h-9 rounded-full bg-white/10 text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
            {getInitials(user?.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <p className="text-xs text-[#9ca3af] truncate">{ROLE_LABELS[user?.role]}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            title="Sign out"
            className="p-2 rounded-lg text-[#9ca3af] hover:text-white hover:bg-white/[0.08] transition-colors"
          >
            <FiLogOut className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-30">{content}</aside>

      <AnimatePresence>
        {isOpen && (
          <div className="lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              style={{ background: 'var(--overlay)' }}
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 w-72 max-w-[85vw] z-50"
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation"
                className="absolute top-4 right-3 z-10 p-2 rounded-lg text-[#9ca3af] hover:text-white hover:bg-white/[0.08]"
              >
                <FiX className="w-5 h-5" />
              </button>
              {content}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
