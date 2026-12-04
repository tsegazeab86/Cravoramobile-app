import { ChefHat, ChevronDown, ShieldCheck, Truck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND_IMAGES } from '@/assets/images';
import { Button, PageHeader } from '@/components/common';
import { APP_ROUTES } from '@/constants';

const ROLES_OVERVIEW = [
  {
    icon: Users,
    title: 'Customers',
    description:
      'Browse Injibara and Addis Ababa kitchens, build single-kitchen carts in ETB, choose Cash on Delivery or online payment, and track every stage.',
  },
  {
    icon: ChefHat,
    title: 'Restaurant Owners',
    description:
      'Organize Ethiopian culinary categories, update item availability and prep times, accept incoming orders, and monitor kitchen revenue.',
  },
  {
    icon: Truck,
    title: 'Delivery Riders',
    description:
      'Toggle availability status, inspect assigned pickup routes and customer addresses, and advance 7-stage delivery milestones cleanly.',
  },
  {
    icon: ShieldCheck,
    title: 'Platform Administrators',
    description:
      'Approve new restaurant partners, manage user and courier accounts, audit order fulfillment, and curate platform categories.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'Why does QuickBite keep my cart scoped to one kitchen at a time?',
    answer:
      'Keeping each order within a single Ethiopian partner kitchen ensures accurate preparation times, single-courier routing, and piping-hot Injera, Wat, or Tibs delivery.',
  },
  {
    question: 'What payment methods can customers choose at checkout?',
    answer:
      'Customers can pay via Cash on Delivery (settled when the courier completes handoff) or Online payment, with full itemized ETB fee transparency before confirming.',
  },
  {
    question: 'How do restaurant partners and delivery riders coordinate?',
    answer:
      'Kitchens confirm incoming orders and mark prep milestones inside the Owner Portal, while assigned riders accept pickups and update delivery progress in real time.',
  },
  {
    question: 'When can a customer submit a rating or review?',
    answer:
      'Verified reviews can be submitted once an order reaches the Delivered milestone, keeping kitchen ratings grounded in completed QuickBite orders.',
  },
];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        title="About QuickBite"
        description="Freshly plated & delivered with care — built for transparent Ethiopian ordering, kitchen coordination, and dependable delivery."
      />

      <div className="savora-fade-up mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="space-y-4 lg:col-span-6">
          <h2 className="text-2xl font-bold text-[#111827] dark:text-[#F9FAFB]">
            Built around real{' '}
            <span className="savora-marker-highlight">kitchen and delivery</span> workflows
          </h2>
          <p className="text-sm leading-relaxed text-[#6B7280] dark:text-[#9CA3AF] sm:text-base">
            QuickBite connects Ethiopian diners, independent kitchens, and local delivery riders in
            one unified platform. Every screen—from ETB item pricing to 7-stage courier tracking—is
            designed around operational clarity and culinary care.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to={APP_ROUTES.RESTAURANTS}>
              <Button variant="primary">Explore kitchens</Button>
            </Link>
            <Link to={APP_ROUTES.REGISTER}>
              <Button variant="outline">Create account</Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="savora-card-shine qb-glow-border group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md transition-shadow duration-200 hover:shadow-xl dark:border-white/10 dark:bg-[#171E2B]">
            <img
              src={BRAND_IMAGES.heroMesobFeast}
              alt="Freshly plated Ethiopian Mesob feast ready for QuickBite delivery"
              referrerPolicy="no-referrer"
              className="savora-image-zoom aspect-[16/9] w-full object-cover"
            />
          </div>
        </div>
      </div>

      <section className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {ROLES_OVERVIEW.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="savora-card-hover savora-card-shine qb-glow-border group rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-[#171E2B]"
            >
              <span className="savora-icon-bounce flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#F97316] group-hover:bg-[#F97316] group-hover:text-white dark:bg-[#F97316]/15">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
                {item.description}
              </p>
            </div>
          );
        })}
      </section>

      <div className="my-12 savora-divider-shimmer" aria-hidden="true" />

      <section className="max-w-3xl">
        <h2 className="text-xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] sm:text-2xl">
          How QuickBite operates
        </h2>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
          Common questions about ordering, fulfillment, and role workflows.
        </p>

        <div className="mt-6 space-y-3">
          {FAQ_ITEMS.map((faq) => (
            <details
              key={faq.question}
              className="savora-accordion rounded-xl border border-gray-200 bg-white px-5 py-4 dark:border-white/10 dark:bg-[#171E2B]"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold text-[#111827] dark:text-[#F9FAFB] select-none">
                <span>{faq.question}</span>
                <ChevronDown
                  className="savora-accordion-chevron h-4 w-4 shrink-0 text-[#6B7280] dark:text-[#9CA3AF]"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 border-t border-gray-100 pt-3 text-sm leading-relaxed text-[#6B7280] dark:border-white/10 dark:text-[#9CA3AF]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
