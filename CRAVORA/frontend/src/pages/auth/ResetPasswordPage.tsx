import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Button, Input } from '@/components/common';
import { FormErrorBanner, PasswordInput } from '@/components/forms';
import { APP_ROUTES } from '@/constants';
import { authService, normalizeApiError } from '@/services/api';

const resetSchema = z
  .object({
    token: z.string().trim().min(1, 'Reset token is required.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
      .regex(/[0-9]/, 'Password must include at least one number.'),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type ResetFormValues = z.infer<typeof resetSchema>;

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get('token') ?? '';
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resetDone, setResetDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      token: initialToken,
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: ResetFormValues) => {
    setSubmitError(null);
    try {
      await authService.resetPassword({
        token: values.token,
        password: values.password,
      });
      setResetDone(true);
    } catch (error) {
      setSubmitError(normalizeApiError(error).message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
        Reset password
      </h1>
      <p className="mt-1.5 text-sm text-[#6B7280]">
        Choose a strong new password for your CRAVORA account.
      </p>

      {resetDone ? (
        <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-[#16A34A] shrink-0" />
            <div>
              <h2 className="text-sm font-semibold text-[#111827]">Password updated</h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                Your password has been reset. You may now sign in with your new credentials.
              </p>
              <Link
                to={APP_ROUTES.LOGIN}
                className="mt-3 inline-block text-xs font-semibold text-[#F97316] hover:text-[#EA580C]"
              >
                Continue to sign in
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <FormErrorBanner message={submitError} />

          <Input
            label="Reset token"
            type="text"
            placeholder="Paste reset token from your email"
            required
            error={errors.token?.message}
            {...register('token')}
          />

          <PasswordInput
            label="New password"
            autoComplete="new-password"
            placeholder="At least 8 chars, 1 uppercase, 1 number"
            required
            error={errors.password?.message}
            {...register('password')}
          />

          <PasswordInput
            label="Confirm new password"
            autoComplete="new-password"
            placeholder="Re-enter new password"
            required
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" variant="primary" fullWidth isLoading={isSubmitting}>
            Update password
          </Button>
        </form>
      )}
    </div>
  );
}
