import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Tags, Receipt, PiggyBank } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const ProtectedRoute = () => {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <div className="loading-screen">Loading Finance Tracker...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>FinTrack</h2>
        </div>
        <nav className="sidebar-nav">
          <NavLink to="/" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'} end>
            <LayoutDashboard size={20} /> Dashboard
          </NavLink>
          <NavLink to="/transactions" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
            <Receipt size={20} /> Transactions
          </NavLink>
          <NavLink to="/categories" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
            <Tags size={20} /> Categories
          </NavLink>
          <NavLink to="/budgets" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
            <PiggyBank size={20} /> Budgets
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div>
            <div className="user-details">
              <span className="user-name">{user.name}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default ProtectedRoute;
