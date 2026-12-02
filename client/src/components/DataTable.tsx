import type { ReactNode } from 'react';
import type { Order } from '../api/types';

export interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (row: T) => ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string | number;
  sort: string;
  order: Order;
  onSort: (key: string) => void;
  loading?: boolean;
  emptyText?: string;
}

export function DataTable<T>({ columns, rows, rowKey, sort, order, onSort, loading, emptyText = 'No results found.' }: Props<T>) {
  return (
    <div className="table-wrap" aria-busy={loading}>
      <table>
        <thead>
          <tr>
            {columns.map((c) => {
              const active = c.key === sort;
              return (
                <th
                  key={c.key}
                  aria-sort={active ? (order === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {c.sortable ? (
                    <button type="button" className="sort-btn" onClick={() => onSort(c.key)}>
                      {c.label}
                      <span className="sort-ind">{active ? (order === 'asc' ? '▲' : '▼') : '↕'}</span>
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows?.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((c) => (
                <td key={c.key}>{c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '—')}</td>
              ))}
            </tr>
          ))}
          {!loading && rows?.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="muted center">
                {emptyText}
              </td>
            </tr>
          )}
          {loading && !rows && (
            <tr>
              <td colSpan={columns.length} className="muted center">
                Loading…
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
