import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Banknote, CreditCard } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button, EmptyState, Input, PageHeader } from '@/components/common';
import { CustomerShell } from '@/components/customer';
import { FormErrorBanner, Textarea } from '@/components/forms';
import { APP_ROUTES } from '@/constants';
import { useAsyncData, useCart } from '@/hooks';
import { normalizeApiError, orderService, userService } from '@/services/api';
import type { PaymentMethod, SavedAddress } from '@/types';
import { cn, formatCurrency } from '@/utils';

const checkoutSchema = z.object({
  country: z.string().trim().min(2, 'Country is required.'),
  city: z.string().trim().min(2, 'City is required.'),
  region: z.string().trim().optional(),
  street: z.string().trim().min(4, 'Street address is required.'),
  instructions: z.string().trim().optional(),
  customerNote: z.string().trim().optional(),
  paymentMethod: z.enum(['CASH_ON_DELIVERY', 'ONLINE']),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, subtotal, total, clearCart } = useCart();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');

  const addressesQuery = useAsyncData(async () => {
    const res = await userService.getSavedAddresses();
    return res.data;
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      country: '',
      city: '',
      region: '',
      street: '',
      instructions: '',
      customerNote: '',
      paymentMethod: 'CASH_ON_DELIVERY',
    },
  });

  const paymentMethod = watch('paymentMethod');

  const handleSelectSavedAddress = (address: SavedAddress) => {
    setSelectedAddressId(address.id);
    setValue('country', address.country, { shouldValidate: true });
    setValue('city', address.city, { shouldValidate: true });
    setValue('region', address.region ?? '', { shouldValidate: true });
    setValue('street', address.street, { shouldValidate: true });
    setValue('instructions', address.instructions ?? '', { shouldValidate: true });
  };

  const onSubmit = async (values: CheckoutFormValues) => {
    setSubmitError(null);
    try {
      const res = await orderService.createOrder({
        deliveryAddress: {
          country: values.country,
          city: values.city,
          region: values.region || undefined,
          street: values.street,
          instructions: values.instructions || undefined,
        },
        paymentMethod: values.paymentMethod as PaymentMethod,
        customerNote: values.customerNote || undefined,
        items: cart.items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
        })),
      });
      clearCart();
      navigate(`/customer/orders/${res.data.id}`);
    } catch (err) {
      setSubmitError(normalizeApiError(err).message);
    }
  };

  return (
    <CustomerShell
      breadcrumbs={[
        { label: 'Customer', to: APP_ROUTES.CUSTOMER_DASHBOARD },
        { label: 'Cart', to: APP_ROUTES.CUSTOMER_CART },
        { label: 'Checkout' },
      ]}
    >
      <PageHeader
        title="Checkout"
        description="Confirm your delivery address and payment method before placing your order."
      />

      <div className="mt-6">
        {cart.items.length === 0 ? (
          <EmptyState
            title="Nothing to check out"
            description="Add items from a restaurant menu before proceeding to checkout."
            actionLabel="Browse restaurants"
            onAction={() => navigate(APP_ROUTES.RESTAURANTS)}
          />
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12"
            noValidate
          >
            <div className="space-y-6 lg:col-span-8">
              <FormErrorBanner message={submitError} />

              {/* Saved Address Selection */}
              <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-[#171E2B]">
                <h2 className="text-base font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  1. Delivery address
                </h2>
                {addressesQuery.data && addressesQuery.data.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {addressesQuery.data.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => handleSelectSavedAddress(addr)}
                        className={cn(
                          'rounded-lg border p-3.5 text-left text-sm transition-colors cursor-pointer',
                          selectedAddressId === addr.id
                            ? 'border-[#F97316] bg-orange-50/40 dark:bg-[#F97316]/15'
                            : 'border-gray-200 hover:border-gray-300 dark:border-white/15 dark:hover:border-white/30'
                        )}
                      >
                        <p className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                          {addr.label}
                        </p>
                        <p className="mt-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                          {addr.street}, {addr.city}
                        </p>
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-4 space-y-4">
                  <Input
                    label="Street address"
                    required
                    placeholder="742 Evergreen Terrace, Apt 4B"
                    error={errors.street?.message}
                    {...register('street')}
                  />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Input
                      label="City"
                      required
                      error={errors.city?.message}
                      {...register('city')}
                    />
                    <Input
                      label="Region / State"
                      error={errors.region?.message}
                      {...register('region')}
                    />
                    <Input
                      label="Country"
                      required
                      error={errors.country?.message}
                      {...register('country')}
                    />
                  </div>
                  <Input
                    label="Drop-off instructions"
                    placeholder="Optional gate code or entrance note"
                    error={errors.instructions?.message}
                    {...register('instructions')}
                  />
                  <Textarea
                    label="Kitchen note"
                    placeholder="Optional allergy or preparation request"
                    error={errors.customerNote?.message}
                    {...register('customerNote')}
                  />
                </div>
              </section>

              {/* Payment Method */}
              <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-[#171E2B]">
                <h2 className="text-base font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  2. Payment method
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors',
                      paymentMethod === 'CASH_ON_DELIVERY'
                        ? 'border-[#F97316] bg-orange-50/40 dark:bg-[#F97316]/15'
                        : 'border-gray-200 hover:border-gray-300 dark:border-white/15 dark:hover:border-white/30'
                    )}
                  >
                    <input
                      type="radio"
                      value="CASH_ON_DELIVERY"
                      className="mt-1 accent-[#F97316]"
                      {...register('paymentMethod')}
                    />
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                        <Banknote className="h-4 w-4 text-[#16A34A]" />
                        Cash on Delivery
                      </span>
                      <p className="mt-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                        Pay the courier in cash when your order arrives.
                      </p>
                    </div>
                  </label>

                  <label
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors',
                      paymentMethod === 'ONLINE'
                        ? 'border-[#F97316] bg-orange-50/40 dark:bg-[#F97316]/15'
                        : 'border-gray-200 hover:border-gray-300 dark:border-white/15 dark:hover:border-white/30'
                    )}
                  >
                    <input
                      type="radio"
                      value="ONLINE"
                      className="mt-1 accent-[#F97316]"
                      {...register('paymentMethod')}
                    />
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                        <CreditCard className="h-4 w-4 text-[#F97316]" />
                        Online Payment
                      </span>
                      <p className="mt-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                        Processed securely once payment gateway integration is active.
                      </p>
                    </div>
                  </label>
                </div>
              </section>
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-[#171E2B]">
                <h2 className="text-lg font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  Order summary
                </h2>
                {cart.restaurantName && (
                  <p className="mt-1 text-xs text-[#D6A756]">From {cart.restaurantName}</p>
                )}

                <ul className="mt-4 divide-y divide-gray-100 dark:divide-white/10">
                  {cart.items.map((item) => (
                    <li
                      key={item.menuItemId}
                      className="flex justify-between gap-2 py-2.5 text-sm"
                    >
                      <span className="text-[#111827] dark:text-[#F9FAFB]">
                        <span className="font-semibold tabular-nums">{item.quantity}×</span>{' '}
                        {item.menuItem.name}
                      </span>
                      <span className="font-medium text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-4 space-y-2.5 border-t border-gray-200 pt-4 text-sm dark:border-white/10">
                  <div className="flex justify-between">
                    <dt className="text-[#6B7280] dark:text-[#9CA3AF]">Subtotal</dt>
                    <dd className="tabular-nums">{formatCurrency(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6B7280] dark:text-[#9CA3AF]">Delivery fee</dt>
                    <dd className="tabular-nums">
                      {cart.deliveryFee === 0 ? 'Free' : formatCurrency(cart.deliveryFee)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-[#111827] dark:border-white/10 dark:text-[#F9FAFB]">
                    <dt>Total</dt>
                    <dd className="text-[#F97316] tabular-nums">{formatCurrency(total)}</dd>
                  </div>
                </dl>

                <div className="mt-6">
                  <Button type="submit" variant="primary" fullWidth isLoading={isSubmitting}>
                    Place order
                  </Button>
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>
    </CustomerShell>
  );
}
