import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { Button, Input } from '@/components/common';
import { FormErrorBanner } from '@/components/forms';
import { APP_ROUTES } from '@/constants';
import { authService, normalizeApiError } from '@/services/api';

const forgotSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

export function ForgotPasswordPage() {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotFormValues) => {
    setSubmitError(null);
    try {
      await authService.forgotPassword(values);
      setSubmitted(true);
    } catch (error) {
      setSubmitError(normalizeApiError(error).message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
        Forgot password
      </h1>
      <p className="mt-1.5 text-sm text-[#6B7280]">
        Enter your account email and we will send password reset instructions when the backend
        service is connected.
      </p>

      {submitted ? (
        <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-[#16A34A] shrink-0" />
            <div>
              <h2 className="text-sm font-semibold text-[#111827]">Reset request sent</h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                If an account matches that email address, password reset instructions have been
                issued.
              </p>
            </div>
          </div>
        </div>
      ) : (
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

          <Button type="submit" variant="primary" fullWidth isLoading={isSubmitting}>
            Send reset link
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-[#6B7280]">
        Remembered your password?{' '}
        <Link
          to={APP_ROUTES.LOGIN}
          className="font-semibold text-[#F97316] hover:text-[#EA580C]"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
