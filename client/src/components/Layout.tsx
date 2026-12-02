import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABEL } from '../api/types';

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links =
    user?.role === 'ADMIN'
      ? [
          ['/admin', 'Dashboard'],
          ['/admin/users', 'Users'],
          ['/admin/stores', 'Stores'],
        ]
      : user?.role === 'USER'
        ? [['/stores', 'Stores']]
        : [['/owner', 'Dashboard']];

  return (
    <>
      <header className="nav">
        <strong className="brand">StoreRatings</strong>
        <nav>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end>
              {label}
            </NavLink>
          ))}
          <NavLink to="/password">Change password</NavLink>
        </nav>
        <div className="nav-user">
          <span className="muted small">{user && ROLE_LABEL[user.role]}</span>
          <button
            type="button"
            className="btn secondary"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Log out
          </button>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
