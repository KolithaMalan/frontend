import { Outlet, Navigate, Link } from 'react-router-dom';
import { FiTruck, FiCheckCircle, FiClock, FiShield } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';
import ThemeToggle from '../components/common/ThemeToggle';

const POINTS = [
  { icon: FiClock, title: 'Request in a minute', text: 'Pick the route, date and time slot. Distance is calculated for you.' },
  { icon: FiCheckCircle, title: 'Clear approvals', text: 'Administrator approval, plus Project Manager review for trips over 15 km.' },
  { icon: FiShield, title: 'No double bookings', text: 'A vehicle and driver can only be booked once for any time slot.' },
];

const AuthLayout = () => {
  const { loading, isAuthenticated } = useAuth();

  if (loading) return <Loader fullScreen text="Loading..." />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen flex bg-app">
      <aside className="hidden lg:flex lg:w-[46%] xl:w-1/2 relative overflow-hidden bg-navy-900 p-12 flex-col justify-between">

        <Link to="/" className="relative flex items-center gap-3 w-fit">
          <div className="w-11 h-11 rounded-xl bg-primary-500 flex items-center justify-center">
            <FiTruck className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xl font-semibold text-white tracking-tight">RideManager</p>
            <p className="text-xs text-[#9ca3af]">Fleet & ride requests</p>
          </div>
        </Link>

        <div className="relative max-w-md">
          <h2 className="text-[2.1rem] xl:text-[2.5rem] font-semibold leading-[1.12] text-white tracking-tight">
            Company rides,<br />requested and approved<br /><span className="text-blue-200">without the <span className="whitespace-nowrap">back-and-forth.</span></span>
          </h2>
          <ul className="mt-10 space-y-5">
            {POINTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="w-10 h-10 rounded-xl bg-white/[0.07] border border-white/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-blue-200" />
                </span>
                <div>
                  <p className="font-semibold text-white">{title}</p>
                  <p className="text-sm text-[#d1d5db] mt-0.5">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-[#9ca3af]">© {new Date().getFullYear()} RideManager · Sobadhanavi</p>
      </aside>

      <main className="flex-1 flex flex-col">
        <div className="flex justify-end p-4">
          <ThemeToggle />
        </div>
        <div className="flex-1 flex items-center justify-center px-5 pb-12">
          <div className="w-full max-w-[420px]">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
