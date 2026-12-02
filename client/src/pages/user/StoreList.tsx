import { useState } from 'react';
import { api, errorMessage } from '../../api/client';
import { useApi, useDebounced } from '../../hooks/useApi';
import { useSort } from '../../hooks/useSort';
import { DataTable, type Column } from '../../components/DataTable';
import { RatingValue, StarInput } from '../../components/StarRating';
import type { UserStoreRow } from '../../api/types';

export default function StoreList() {
  const [filters, setFilters] = useState({ name: '', address: '' });
  const debounced = useDebounced(filters);
  const { sort, order, toggle } = useSort('name');
  const { data, error, loading, reload } = useApi<{ stores: UserStoreRow[] }>('/stores', { ...debounced, sort, order });
  const [savingId, setSavingId] = useState<number | null>(null);
  const [rateError, setRateError] = useState('');

  const rate = async (storeId: number, value: number) => {
    setSavingId(storeId);
    setRateError('');
    try {
      await api.put(`/stores/${storeId}/rating`, { value });
      await reload();
    } catch (e) {
      setRateError(errorMessage(e));
    } finally {
      setSavingId(null);
    }
  };

  const columns: Column<UserStoreRow>[] = [
    { key: 'name', label: 'Store', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'rating', label: 'Overall rating', sortable: true, render: (s) => <RatingValue value={s.rating} /> },
    {
      key: 'myRating',
      label: 'Your rating',
      sortable: true,
      render: (s) => (s.myRating ? `${s.myRating} / 5` : <span className="muted">Not rated</span>),
    },
    {
      key: 'action',
      label: 'Submit / modify rating',
      render: (s) => <StarInput value={s.myRating} disabled={savingId === s.id} onChange={(v) => rate(s.id, v)} />,
    },
  ];

  return (
    <>
      <h1>Stores</h1>
      <div className="filters">
        <input placeholder="Search by name" value={filters.name} onChange={(e) => setFilters((f) => ({ ...f, name: e.target.value }))} />
        <input
          placeholder="Search by address"
          value={filters.address}
          onChange={(e) => setFilters((f) => ({ ...f, address: e.target.value }))}
        />
      </div>
      {(error || rateError) && <div className="alert error">{error || rateError}</div>}
      <DataTable columns={columns} rows={data?.stores} rowKey={(s) => s.id} sort={sort} order={order} onSort={toggle} loading={loading} />
    </>
  );
}
