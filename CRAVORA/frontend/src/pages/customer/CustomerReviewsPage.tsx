import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Star } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  PageHeader,
  Select,
  SkeletonLoader,
} from '@/components/common';
import { CustomerShell } from '@/components/customer';
import { FormErrorBanner, Textarea } from '@/components/forms';
import { APP_ROUTES } from '@/constants';
import { useAsyncData } from '@/hooks';
import { normalizeApiError, reviewService } from '@/services/api';
import { formatShortDate } from '@/utils';

const reviewSchema = z.object({
  orderId: z.string().trim().min(1, 'Order ID is required.'),
  rating: z
    .number()
    .int()
    .min(1, 'Rating must be 1 to 5.')
    .max(5, 'Rating must be 1 to 5.'),
  comment: z.string().trim().optional(),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

export function CustomerReviewsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const reviewsQuery = useAsyncData(async () => {
    const res = await reviewService.listCustomerReviews();
    return res.data;
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { orderId: '', rating: 5, comment: '' },
  });

  const onSubmit = async (values: ReviewFormValues) => {
    setSubmitError(null);
    try {
      await reviewService.createReview({
        orderId: values.orderId,
        rating: values.rating,
        comment: values.comment || undefined,
      });
      reset();
      setModalOpen(false);
      await reviewsQuery.refetch();
    } catch (err) {
      setSubmitError(normalizeApiError(err).message);
    }
  };

  const reviews = reviewsQuery.data ?? [];

  return (
    <CustomerShell
      breadcrumbs={[
        { label: 'Customer', to: APP_ROUTES.CUSTOMER_DASHBOARD },
        { label: 'Reviews' },
      ]}
    >
      <PageHeader
        title="My Reviews"
        description="Ratings and feedback you submitted for delivered restaurant orders."
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            Write a review
          </Button>
        }
      />

      <div className="mt-6">
        {reviewsQuery.isLoading ? (
          <SkeletonLoader variant="card" count={3} />
        ) : reviewsQuery.error ? (
          <ErrorState
            title="Reviews unavailable"
            message={reviewsQuery.error.message}
            onRetry={() => void reviewsQuery.refetch()}
          />
        ) : reviews.length === 0 ? (
          <EmptyState
            title="No reviews submitted yet"
            description="After an order is marked delivered, you can submit one verified rating per order."
            icon={<Star className="h-5 w-5" />}
            actionLabel="Write a review"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-xl border border-gray-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-[#111827]">
                    {review.restaurant?.name ?? 'Restaurant'}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-[#111827] tabular-nums">
                    <Star className="h-4 w-4 fill-[#F97316] text-[#F97316]" />
                    {review.rating}/5
                  </span>
                </div>
                {review.comment && (
                  <p className="mt-2 text-sm text-[#6B7280]">{review.comment}</p>
                )}
                <p className="mt-3 text-xs text-[#6B7280] tabular-nums">
                  {formatShortDate(review.createdAt)}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Submit order review"
        description="Reviews are linked 1:1 to a delivered order."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormErrorBanner message={submitError} />
          <Input
            label="Delivered Order ID"
            placeholder="Paste delivered order UUID"
            required
            error={errors.orderId?.message}
            {...register('orderId')}
          />
          <Select
            label="Rating (1 to 5)"
            required
            error={errors.rating?.message}
            options={[
              { label: '5 — Excellent', value: '5' },
              { label: '4 — Very good', value: '4' },
              { label: '3 — Good', value: '3' },
              { label: '2 — Fair', value: '2' },
              { label: '1 — Poor', value: '1' },
            ]}
            {...register('rating', { setValueAs: (value) => Number(value) })}
          />
          <Textarea
            label="Comment"
            placeholder="Share feedback on food quality and packaging"
            error={errors.comment?.message}
            {...register('comment')}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Submit review
            </Button>
          </div>
        </form>
      </Modal>
    </CustomerShell>
  );
}
