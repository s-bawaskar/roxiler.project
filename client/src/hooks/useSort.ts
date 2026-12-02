import { useState } from 'react';
import type { Order } from '../api/types';

export function useSort(initial: string, initialOrder: Order = 'asc') {
  const [sort, setSort] = useState(initial);
  const [order, setOrder] = useState<Order>(initialOrder);
  const toggle = (key: string) => {
    if (key === sort) setOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else {
      setSort(key);
      setOrder('asc');
    }
  };
  return { sort, order, toggle };
}
