import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi, useDebounced } from '../../hooks/useApi';
import { useSort } from '../../hooks/useSort';
import { DataTable, type Column } from '../../components/DataTable';
import { RatingValue } from '../../components/StarRating';
import type { AdminStoreRow } from '../../api/types';

const columns: Column<AdminStoreRow>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'address', label: 'Address', sortable: true },
  { key: 'rating', label: 'Rating', sortable: true, render: (s) => <RatingValue value={s.rating} /> },
];

export default function AdminStores() {
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const debounced = useDebounced(filters);
  const { sort, order, toggle } = useSort('name');
  const { data, error, loading } = useApi<{ stores: AdminStoreRow[] }>('/admin/stores', { ...debounced, sort, order });
  const set = (k: keyof typeof filters) => (v: string) => setFilters((f) => ({ ...f, [k]: v }));

  return (
    <>
      <div className="page-head">
        <h1>Stores</h1>
        <Link className="btn" to="/admin/stores/new">
          Add store
        </Link>
      </div>
      <div className="filters">
        <input placeholder="Filter by name" value={filters.name} onChange={(e) => set('name')(e.target.value)} />
        <input placeholder="Filter by email" value={filters.email} onChange={(e) => set('email')(e.target.value)} />
        <input placeholder="Filter by address" value={filters.address} onChange={(e) => set('address')(e.target.value)} />
      </div>
      {error && <div className="alert error">{error}</div>}
      <DataTable columns={columns} rows={data?.stores} rowKey={(s) => s.id} sort={sort} order={order} onSort={toggle} loading={loading} />
    </>
  );
}
