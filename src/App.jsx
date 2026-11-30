import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import router from './routes';

// Toasts read the theme tokens, so they match light and dark mode automatically
const toastStyle = {
  background: 'var(--surface-raised)',
  color: 'var(--text)',
  border: '1px solid var(--border)',
  borderRadius: '12px',
  padding: '12px 14px',
  fontSize: '0.875rem',
  fontWeight: 500,
  boxShadow: 'var(--shadow-pop)',
  maxWidth: '420px',
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster
          position="top-right"
          gutter={10}
          containerStyle={{ top: 76 }}
          toastOptions={{
            duration: 4000,
            style: toastStyle,
            success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
            error: { duration: 6000, iconTheme: { primary: '#dc2626', secondary: '#fff' } },
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
