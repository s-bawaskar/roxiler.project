import { Link, useParams } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';
import { RatingValue } from '../../components/StarRating';
import { ROLE_LABEL, type AdminUserDetail } from '../../api/types';

export default function UserDetail() {
  const { id } = useParams();
  const { data, error, loading } = useApi<{ user: AdminUserDetail }>(`/admin/users/${id}`);
  const u = data?.user;

  return (
    <>
      <p>
        <Link to="/admin/users">← Back to users</Link>
      </p>
      {loading && <p className="muted">Loading…</p>}
      {error && <div className="alert error">{error}</div>}
      {u && (
        <div className="card narrow">
          <h1>{u.name}</h1>
          <dl className="details">
            <dt>Email</dt>
            <dd>{u.email}</dd>
            <dt>Address</dt>
            <dd>{u.address}</dd>
            <dt>Role</dt>
            <dd>{ROLE_LABEL[u.role]}</dd>
            {u.role === 'OWNER' && (
              <>
                <dt>Store</dt>
                <dd>{u.ownedStore?.name ?? <span className="muted">No store assigned</span>}</dd>
                <dt>Rating</dt>
                <dd>
                  <RatingValue value={u.rating} />
                </dd>
              </>
            )}
          </dl>
        </div>
      )}
    </>
  );
}
