/**
 * Main Application Component
 *
 * Handles authentication state and displays appropriate views:
 * - Auth component for unauthenticated users
 * - Dashboard for authenticated users
 */

import { useAuth } from './hooks/useAuth';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import './App.css';

function App() {
  const { user, loading } = useAuth();

  // Show loading spinner while checking auth state
  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="text-large">Loading...</p>
      </div>
    );
  }

  // Show auth screen if not logged in, otherwise show dashboard
  return (
    <div className="app">
      {user ? (
        <Dashboard />
      ) : (
        <Auth onAuthenticated={() => {
          // Auth state change will be handled by useAuth hook
        }} />
      )}
    </div>
  );
}

export default App;
