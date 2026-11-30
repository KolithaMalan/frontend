import { FiSun, FiMoon, FiMonitor, FiBell, FiMail, FiMessageSquare, FiCheck } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const THEMES = [
  { id: 'light', label: 'Light', icon: FiSun, preview: 'bg-[#f3f4f6]', bar: 'bg-white', line: 'bg-[#e5e7eb]' },
  { id: 'dark', label: 'Dark', icon: FiMoon, preview: 'bg-[#111315]', bar: 'bg-[#1a1d21]', line: 'bg-[#2b3036]' },
  { id: 'system', label: 'Match system', icon: FiMonitor, preview: 'bg-gradient-to-r from-[#f3f4f6] from-50% to-[#111315] to-50%', bar: 'bg-white/70', line: 'bg-[#9ca3af]/40' },
];

const Settings = () => {
  const { user } = useAuth();
  const { preference, theme, setThemePreference } = useTheme();

  return (
    <div className="max-w-3xl space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Personalise how RideManager looks and see how you’re notified.</p>
        </div>
      </div>

      <section className="card" aria-labelledby="appearance-title">
        <h2 id="appearance-title" className="section-title">Appearance</h2>
        <p className="text-sm text-muted mt-1">
          Saved on this device. {preference === 'system' && `Currently following your system (${theme}).`}
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Theme">
          {THEMES.map((t) => {
            const selected = preference === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setThemePreference(t.id)}
                className={`choice !flex-col !items-stretch !gap-3 !p-3 ${selected ? 'choice-selected' : ''}`}
              >
                <span className={`block h-20 rounded-lg border border-default overflow-hidden p-2 ${t.preview}`}>
                  <span className={`block h-3 w-2/3 rounded ${t.bar}`} />
                  <span className={`block h-2 w-1/2 rounded mt-2 ${t.line}`} />
                  <span className={`block h-2 w-3/4 rounded mt-1.5 ${t.line}`} />
                  <span className="block h-3 w-10 rounded mt-2 bg-[#1d5fbf]" />
                </span>
                <span className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <t.icon className="w-4 h-4" /> {t.label}
                  </span>
                  {selected && <FiCheck className="w-4 h-4 text-accent" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card" aria-labelledby="notif-title">
        <div className="flex items-center gap-2">
          <FiBell className="w-4 h-4 text-accent" />
          <h2 id="notif-title" className="section-title">Notifications</h2>
        </div>
        <p className="text-sm text-muted mt-1">Updates about your rides are sent automatically when something changes.</p>
        <ul className="mt-4 divide-y divide-[var(--border)]">
          <li className="flex items-center gap-3 py-3">
            <FiMail className="w-4 h-4 text-subtle" />
            <span className="flex-1 text-sm text-gray-900">Email</span>
            <span className="text-sm text-muted truncate max-w-[55%]">{user?.email}</span>
          </li>
          <li className="flex items-center gap-3 py-3">
            <FiMessageSquare className="w-4 h-4 text-subtle" />
            <span className="flex-1 text-sm text-gray-900">SMS</span>
            <span className="text-sm text-muted">{user?.phone || 'No phone on file'}</span>
          </li>
          <li className="flex items-center gap-3 py-3">
            <FiBell className="w-4 h-4 text-subtle" />
            <span className="flex-1 text-sm text-gray-900">In-app alerts</span>
            <span className="text-sm text-muted">Bell icon and Alerts page</span>
          </li>
        </ul>
        <p className="mt-3 text-xs text-muted">To change your email or phone, update your profile.</p>
      </section>
    </div>
  );
};

export default Settings;
