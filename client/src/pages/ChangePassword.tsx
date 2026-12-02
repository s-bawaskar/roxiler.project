import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { api, errorMessage } from '../api/client';
import { changePasswordSchema, type ChangePasswordForm } from '../lib/validation';
import { FormField } from '../components/FormField';

export default function ChangePassword() {
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordForm>({ resolver: zodResolver(changePasswordSchema) });

  const onSubmit = async (data: ChangePasswordForm) => {
    setMessage(null);
    try {
      await api.put('/auth/password', data);
      setMessage({ type: 'success', text: 'Password updated.' });
      reset();
    } catch (e) {
      setMessage({ type: 'error', text: errorMessage(e) });
    }
  };

  return (
    <form className="card narrow" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h1>Change password</h1>
      {message && <div className={`alert ${message.type}`}>{message.text}</div>}
      <FormField label="Current password" error={errors.currentPassword?.message}>
        <input type="password" autoComplete="current-password" {...register('currentPassword')} />
      </FormField>
      <FormField label="New password (8-16 chars, 1 uppercase, 1 special)" error={errors.newPassword?.message}>
        <input type="password" autoComplete="new-password" {...register('newPassword')} />
      </FormField>
      <button className="btn" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : 'Update password'}
      </button>
    </form>
  );
}
