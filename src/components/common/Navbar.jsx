import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBell, FiChevronDown, FiUser, FiSettings, FiLogOut, FiMenu } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { notificationsAPI } from '../../services/api';
import { getInitials } from '../../utils/helpers';
import { ROLE_LABELS } from '../../utils/constants';
import { formatRelativeTime } from '../../utils/formatters';
import ThemeToggle from './ThemeToggle';

const useClickOutside = (ref, onOutside, active) => {
  useEffect(() => {
    if (!active) return undefined;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onOutside();
    };
    const onKey = (e) => e.key === 'Escape' && onOutside();
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, onOutside, active]);
};

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const menuRef = useRef(null);
  const bellRef = useRef(null);
  const closeMenu = useCallback(() => setShowMenu(false), []);
  const closeBell = useCallback(() => setShowNotifications(false), []);
  useClickOutside(menuRef, closeMenu, showMenu);
  useClickOutside(bellRef, closeBell, showNotifications);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await notificationsAPI.getUnreadCount();
      setUnreadCount(response.data.unreadCount || 0);
    } catch {
      /* non-critical */
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  const toggleNotifications = async () => {
    const next = !showNotifications;
    setShowNotifications(next);
    setShowMenu(false);
    if (next) {
      setLoadingNotifications(true);
      try {
        const response = await notificationsAPI.getAll({ limit: 5, unreadOnly: true });
        setNotifications(response.data.notifications || []);
      } catch {
        setNotifications([]);
      } finally {
        setLoadingNotifications(false);
      }
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const firstName = user?.name?.split(' ')[0] || '';

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-default glass">
      <div className="h-full flex items-center justify-between gap-3 px-4 md:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation"
            className="btn btn-ghost btn-icon lg:hidden -ml-2"
          >
            <FiMenu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">
              {greeting()}, {firstName}
            </p>
            <p className="hidden sm:block text-xs text-muted truncate">
              {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />

          {/* Notifications */}
          <div className="relative" ref={bellRef}>
            <button
              type="button"
              onClick={toggleNotifications}
              aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ''}`}
              aria-expanded={showNotifications}
              className="btn btn-ghost btn-icon relative"
            >
              <FiBell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[1.05rem] h-[1.05rem] px-1 rounded-full bg-red-500 text-white text-[0.65rem] font-bold leading-[1.05rem] text-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] bg-surface border border-default rounded-xl overflow-hidden"
                  style={{ boxShadow: 'var(--shadow-pop)' }}
                >
                  <div className="px-4 py-3 border-b border-default flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-900">Notifications</h3>
                    {unreadCount > 0 && <span className="badge badge-accent">{unreadCount} new</span>}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {loadingNotifications ? (
                      <div className="p-4 space-y-3">
                        <div className="skeleton h-3 w-2/3" />
                        <div className="skeleton h-3 w-1/2" />
                      </div>
                    ) : notifications.length > 0 ? (
                      notifications.map((n) => (
                        <div key={n._id} className="px-4 py-3 border-b border-default last:border-0 hover:bg-surface-muted">
                          <p className="text-sm font-semibold text-gray-900">{n.title}</p>
                          <p className="text-xs text-muted mt-0.5 line-clamp-2">{n.message}</p>
                          <p className="text-[0.7rem] text-subtle mt-1">{formatRelativeTime(n.createdAt)}</p>
                        </div>
                      ))
                    ) : (
                      <p className="px-4 py-8 text-center text-sm text-muted">You&apos;re all caught up.</p>
                    )}
                  </div>
                  <Link
                    to="/alerts"
                    onClick={closeBell}
                    className="block px-4 py-3 text-center text-sm font-semibold text-accent border-t border-default hover:bg-surface-muted"
                  >
                    View all notifications
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Account menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => {
                setShowMenu((v) => !v);
                setShowNotifications(false);
              }}
              aria-expanded={showMenu}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-surface-muted transition-colors"
            >
              <span className="w-9 h-9 rounded-full bg-primary-500 text-white text-sm font-bold flex items-center justify-center">
                {getInitials(user?.name)}
              </span>
              <span className="hidden md:block text-left">
                <span className="block text-sm font-semibold text-gray-900 leading-tight">{user?.name}</span>
                <span className="block text-xs text-muted leading-tight">{ROLE_LABELS[user?.role]}</span>
              </span>
              <FiChevronDown className="hidden md:block w-4 h-4 text-subtle" />
            </button>

            <AnimatePresence>
              {showMenu && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-64 bg-surface border border-default rounded-xl overflow-hidden"
                  style={{ boxShadow: 'var(--shadow-pop)' }}
                >
                  <div className="px-4 py-3 border-b border-default">
                    <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
                    <p className="text-xs text-muted truncate">{user?.email}</p>
                  </div>
                  <div className="p-1.5">
                    <Link to="/profile" role="menuitem" onClick={closeMenu} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-surface-muted">
                      <FiUser className="w-4 h-4" /> My profile
                    </Link>
                    <Link to="/settings" role="menuitem" onClick={closeMenu} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-surface-muted">
                      <FiSettings className="w-4 h-4" /> Settings
                    </Link>
                    <div className="my-1.5 border-t border-default" />
                    <button type="button" role="menuitem" onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50">
                      <FiLogOut className="w-4 h-4" /> Sign out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
