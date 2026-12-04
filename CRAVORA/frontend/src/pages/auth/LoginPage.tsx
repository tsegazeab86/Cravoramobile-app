import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button, Input } from '@/components/common';
import { FormErrorBanner, PasswordInput } from '@/components/forms';
import { APP_ROUTES, ROLE_HOME_ROUTES } from '@/constants';
import { useAuth } from '@/hooks';
import type { ApiErrorPayload } from '@/types';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const from = (location.state as { from?: string } | null)?.from;

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);
    try {
      const user = await login(values);
      navigate(from || ROLE_HOME_ROUTES[user.role], { replace: true });
    } catch (error) {
      const apiErr = error as ApiErrorPayload;
      setSubmitError(apiErr.message || 'Unable to sign in.');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
        Sign in
      </h1>
      <p className="mt-1.5 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
        Enter your QuickBite credentials to access your account.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <FormErrorBanner message={submitError} />

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordInput
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          required
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex items-center justify-end">
          <Link
            to={APP_ROUTES.FORGOT_PASSWORD}
            className="text-xs font-medium text-[#F97316] hover:text-[#EA580C]"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" variant="primary" fullWidth isLoading={isSubmitting}>
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">
        New to QuickBite?{' '}
        <Link
          to={APP_ROUTES.REGISTER}
          className="font-semibold text-[#F97316] hover:text-[#EA580C]"
        >
          Create a customer account
        </Link>
      </p>
    </div>
  );
}
