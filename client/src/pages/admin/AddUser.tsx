import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../../api/client';
import { adminUserSchema, type AdminUserForm } from '../../lib/validation';
import { FormField } from '../../components/FormField';

export default function AddUser() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminUserForm>({ resolver: zodResolver(adminUserSchema), defaultValues: { role: 'USER' } });

  const onSubmit = async (data: AdminUserForm) => {
    setServerError('');
    try {
      await api.post('/admin/users', data);
      navigate('/admin/users');
    } catch (e) {
      setServerError(errorMessage(e));
    }
  };

  return (
    <form className="card narrow" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h1>Add user</h1>
      {serverError && <div className="alert error">{serverError}</div>}
      <FormField label="Name (20-60 characters)" error={errors.name?.message}>
        <input {...register('name')} />
      </FormField>
      <FormField label="Email" error={errors.email?.message}>
        <input type="email" {...register('email')} />
      </FormField>
      <FormField label="Address (max 400 characters)" error={errors.address?.message}>
        <textarea rows={3} {...register('address')} />
      </FormField>
      <FormField label="Password (8-16 chars, 1 uppercase, 1 special)" error={errors.password?.message}>
        <input type="password" autoComplete="new-password" {...register('password')} />
      </FormField>
      <FormField label="Role" error={errors.role?.message}>
        <select {...register('role')}>
          <option value="USER">Normal User</option>
          <option value="ADMIN">System Administrator</option>
          <option value="OWNER">Store Owner</option>
        </select>
      </FormField>
      <button className="btn" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : 'Create user'}
      </button>
    </form>
  );
}
