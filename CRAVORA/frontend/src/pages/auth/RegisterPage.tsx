import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button, Input } from '@/components/common';
import { FormErrorBanner, PasswordInput } from '@/components/forms';
import { APP_ROUTES, ROLE_HOME_ROUTES } from '@/constants';
import { useAuth } from '@/hooks';
import type { ApiErrorPayload } from '@/types';

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
    email: z.string().trim().email('Please enter a valid email address.'),
    phone: z
      .string()
      .trim()
      .optional()
      .refine((val) => !val || val.length >= 7, 'Please enter a valid phone number.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
      .regex(/[0-9]/, 'Password must include at least one number.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitError(null);
    try {
      const user = await registerUser({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone || undefined,
        password: values.password,
      });
      navigate(ROLE_HOME_ROUTES[user.role], { replace: true });
    } catch (error) {
      const apiErr = error as ApiErrorPayload;
      setSubmitError(apiErr.message || 'Unable to complete registration.');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
        Create customer account
      </h1>
      <p className="mt-1.5 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
        Register to save delivery addresses, place orders, and track deliveries.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <FormErrorBanner message={submitError} />

        <Input
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Alex Rivera"
          required
          error={errors.fullName?.message}
          {...register('fullName')}
        />

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Phone number"
          type="tel"
          autoComplete="tel"
          placeholder="+251 91 234 5678"
          error={errors.phone?.message}
          {...register('phone')}
        />

        <PasswordInput
          label="Password"
          autoComplete="new-password"
          placeholder="At least 8 chars, 1 uppercase, 1 number"
          required
          error={errors.password?.message}
          {...register('password')}
        />

        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          required
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" variant="primary" fullWidth isLoading={isSubmitting}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">
        Already have an account?{' '}
        <Link
          to={APP_ROUTES.LOGIN}
          className="font-semibold text-[#F97316] hover:text-[#EA580C]"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
