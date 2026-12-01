import { ChefHat, ShieldCheck, Truck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND_IMAGES } from '@/assets/images';
import { Button, PageHeader } from '@/components/common';
import { APP_ROUTES } from '@/constants';

const ROLES_OVERVIEW = [
  {
    icon: Users,
    title: 'Customers',
    description:
      'Browse local restaurants, build single-kitchen carts, choose Cash on Delivery or online payment, and track every order stage.',
  },
  {
    icon: ChefHat,
    title: 'Restaurant Owners',
    description:
      'Organize food categories, manage item availability and prep times, accept incoming orders, and monitor sales.',
  },
  {
    icon: Truck,
    title: 'Delivery Riders',
    description:
      'Update availability status, view assigned routes and customer addresses, and advance delivery milestones cleanly.',
  },
  {
    icon: ShieldCheck,
    title: 'Platform Administrators',
    description:
      'Approve new restaurant partners, oversee user and rider accounts, monitor order fulfillment, and manage global categories.',
  },
];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        title="About CRAVORA"
        description="A unified food delivery platform built for transparent ordering, kitchen coordination, and dependable delivery."
      />

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="space-y-4 lg:col-span-6">
          <h2 className="text-2xl font-bold text-[#111827]">
            Built around real kitchen and delivery workflows
          </h2>
          <p className="text-sm leading-relaxed text-[#6B7280] sm:text-base">
            CRAVORA connects customers, independent restaurants, and delivery riders in one
            coherent platform. Every screen—from cart item pricing to courier status updates—is
            designed around transactional clarity and clean operations.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to={APP_ROUTES.RESTAURANTS}>
              <Button variant="primary">Explore restaurants</Button>
            </Link>
            <Link to={APP_ROUTES.REGISTER}>
              <Button variant="outline">Create account</Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <img
              src={BRAND_IMAGES.promoFreshDelivery}
              alt="Prepared restaurant orders lined up for delivery pickup"
              referrerPolicy="no-referrer"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        </div>
      </div>

      <section className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {ROLES_OVERVIEW.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-xl border border-gray-200 bg-white p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#F97316]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-[#111827]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">{item.description}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
