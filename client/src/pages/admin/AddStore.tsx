import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../../api/client';
import { useApi } from '../../hooks/useApi';
import { adminStoreSchema, type AdminStoreForm } from '../../lib/validation';
import { FormField } from '../../components/FormField';

export default function AddStore() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const owners = useApi<{ owners: { id: number; name: string; email: string }[] }>('/admin/owners/available');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminStoreForm>({ resolver: zodResolver(adminStoreSchema) });

  const onSubmit = async (data: AdminStoreForm) => {
    setServerError('');
    try {
      await api.post('/admin/stores', {
        name: data.name,
        email: data.email,
        address: data.address,
        ownerId: data.ownerId ? Number(data.ownerId) : null,
      });
      navigate('/admin/stores');
    } catch (e) {
      setServerError(errorMessage(e));
    }
  };

  return (
    <form className="card narrow" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h1>Add store</h1>
      {serverError && <div className="alert error">{serverError}</div>}
      <FormField label="Store name (20-60 characters)" error={errors.name?.message}>
        <input {...register('name')} />
      </FormField>
      <FormField label="Email" error={errors.email?.message}>
        <input type="email" {...register('email')} />
      </FormField>
      <FormField label="Address (max 400 characters)" error={errors.address?.message}>
        <textarea rows={3} {...register('address')} />
      </FormField>
      <FormField label="Store owner (optional)">
        <select {...register('ownerId')}>
          <option value="">— No owner assigned —</option>
          {owners.data?.owners.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name} ({o.email})
            </option>
          ))}
        </select>
      </FormField>
      <button className="btn" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : 'Create store'}
      </button>
    </form>
  );
}
