import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/client';
import { HOME_BY_ROLE } from '../api/types';
import { signupSchema, type SignupForm } from '../lib/validation';
import { FormField } from '../components/FormField';

export default function Signup() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupForm>({ resolver: zodResolver(signupSchema) });

  if (user) return <Navigate to={HOME_BY_ROLE[user.role]} replace />;

  const onSubmit = async (data: SignupForm) => {
    setServerError('');
    try {
      const u = await signup(data);
      navigate(HOME_BY_ROLE[u.role], { replace: true });
    } catch (e) {
      setServerError(errorMessage(e));
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit(onSubmit)} noValidate>
        <h1>Create account</h1>
        {serverError && <div className="alert error">{serverError}</div>}
        <FormField label="Name (20-60 characters)" error={errors.name?.message}>
          <input autoComplete="name" {...register('name')} />
        </FormField>
        <FormField label="Email" error={errors.email?.message}>
          <input type="email" autoComplete="email" {...register('email')} />
        </FormField>
        <FormField label="Address (max 400 characters)" error={errors.address?.message}>
          <textarea rows={3} {...register('address')} />
        </FormField>
        <FormField label="Password (8-16 chars, 1 uppercase, 1 special)" error={errors.password?.message}>
          <input type="password" autoComplete="new-password" {...register('password')} />
        </FormField>
        <button className="btn" disabled={isSubmitting}>
          {isSubmitting ? 'Creating…' : 'Sign up'}
        </button>
        <p className="muted small">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
