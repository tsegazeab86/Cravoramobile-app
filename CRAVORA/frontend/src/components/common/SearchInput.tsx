import { Search, X } from 'lucide-react';
import { cn } from '@/utils';

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  onSubmit?: () => void;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  className,
  onSubmit,
}: SearchInputProps) {
  return (
    <div className={cn('relative flex items-center', className)}>
      <Search
        className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#6B7280]"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && onSubmit) {
            e.preventDefault();
            onSubmit();
          }
        }}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="min-h-[42px] w-full rounded-lg border border-gray-300 bg-white pl-10 pr-9 text-sm text-[#111827] placeholder:text-[#6B7280] transition-colors duration-150 focus:border-[#F97316] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/30"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-[#6B7280] hover:bg-gray-100 hover:text-[#111827] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
