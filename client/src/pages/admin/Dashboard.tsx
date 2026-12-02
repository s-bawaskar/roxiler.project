import { Link } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';

export default function AdminDashboard() {
  const { data, error, loading } = useApi<{ users: number; stores: number; ratings: number }>('/admin/stats');

  return (
    <>
      <h1>Dashboard</h1>
      {error && <div className="alert error">{error}</div>}
      <div className="stats">
        <div className="card stat">
          <span className="muted">Total users</span>
          <strong>{loading ? '…' : data?.users}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Total stores</span>
          <strong>{loading ? '…' : data?.stores}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Total ratings</span>
          <strong>{loading ? '…' : data?.ratings}</strong>
        </div>
      </div>
      <div className="actions">
        <Link className="btn" to="/admin/users/new">
          Add user
        </Link>
        <Link className="btn" to="/admin/stores/new">
          Add store
        </Link>
      </div>
    </>
  );
}
