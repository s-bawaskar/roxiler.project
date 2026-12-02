import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi, useDebounced } from '../../hooks/useApi';
import { useSort } from '../../hooks/useSort';
import { DataTable, type Column } from '../../components/DataTable';
import { ROLE_LABEL, type AdminUserRow } from '../../api/types';

const columns: Column<AdminUserRow>[] = [
  { key: 'name', label: 'Name', sortable: true, render: (u) => <Link to={`/admin/users/${u.id}`}>{u.name}</Link> },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'address', label: 'Address', sortable: true },
  { key: 'role', label: 'Role', sortable: true, render: (u) => ROLE_LABEL[u.role] },
];

export default function AdminUsers() {
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const debounced = useDebounced(filters);
  const { sort, order, toggle } = useSort('name');
  const { data, error, loading } = useApi<{ users: AdminUserRow[] }>('/admin/users', { ...debounced, sort, order });
  const set = (k: keyof typeof filters) => (v: string) => setFilters((f) => ({ ...f, [k]: v }));

  return (
    <>
      <div className="page-head">
        <h1>Users</h1>
        <Link className="btn" to="/admin/users/new">
          Add user
        </Link>
      </div>
      <div className="filters">
        <input placeholder="Filter by name" value={filters.name} onChange={(e) => set('name')(e.target.value)} />
        <input placeholder="Filter by email" value={filters.email} onChange={(e) => set('email')(e.target.value)} />
        <input placeholder="Filter by address" value={filters.address} onChange={(e) => set('address')(e.target.value)} />
        <select value={filters.role} onChange={(e) => set('role')(e.target.value)} aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="ADMIN">System Administrator</option>
          <option value="USER">Normal User</option>
          <option value="OWNER">Store Owner</option>
        </select>
      </div>
      {error && <div className="alert error">{error}</div>}
      <DataTable columns={columns} rows={data?.users} rowKey={(u) => u.id} sort={sort} order={order} onSort={toggle} loading={loading} />
    </>
  );
}
