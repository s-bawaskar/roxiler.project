import { useSort } from '../../hooks/useSort';
import { useApi } from '../../hooks/useApi';
import { DataTable, type Column } from '../../components/DataTable';
import { RatingValue } from '../../components/StarRating';
import type { OwnerDashboard, Rater } from '../../api/types';

const columns: Column<Rater>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'address', label: 'Address' },
  { key: 'value', label: 'Rating', sortable: true, render: (r) => `${r.value} / 5` },
  { key: 'updatedAt', label: 'Last updated', sortable: true, render: (r) => new Date(r.updatedAt).toLocaleDateString() },
];

export default function OwnerDashboardPage() {
  const { sort, order, toggle } = useSort('updatedAt', 'desc');
  const { data, error, loading } = useApi<OwnerDashboard>('/owner/dashboard', { sort, order });

  return (
    <>
      <h1>{data ? data.store.name : 'Dashboard'}</h1>
      {error && <div className="alert error">{error}</div>}
      {data && (
        <>
          <div className="stats">
            <div className="card stat">
              <span className="muted">Average rating</span>
              <strong>
                <RatingValue value={data.averageRating} />
              </strong>
            </div>
            <div className="card stat">
              <span className="muted">Total ratings</span>
              <strong>{data.ratingCount}</strong>
            </div>
          </div>
          <h2>Users who rated your store</h2>
          <DataTable
            columns={columns}
            rows={data.raters}
            rowKey={(r) => r.id}
            sort={sort}
            order={order}
            onSort={toggle}
            loading={loading}
            emptyText="No one has rated your store yet."
          />
        </>
      )}
    </>
  );
}
