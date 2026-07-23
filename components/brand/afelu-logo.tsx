import Link from 'next/link';

import { cn } from '@/lib/utils';

type LogoTone = 'dark' | 'light';

interface AfeluMarkProps {
  className?: string;
  tone?: LogoTone;
  title?: string;
}

export function AfeluMark({
  className,
  tone = 'dark',
  title = 'Afelu',
}: AfeluMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label={title}
      className={cn(
        tone === 'dark' ? 'text-emerald-950' : 'text-white',
        className,
      )}
    >
      <title>{title}</title>
      <path
        fill="currentColor"
        d="M13 4h22c5.52 0 10 4.48 10 10v16c0 5.52-4.48 10-10 10h-8.25l-7.4 5.36A2.1 2.1 0 0 1 16 43.66V40h-3C7.48 40 3 35.52 3 30V14C3 8.48 7.48 4 13 4Z"
      />
      <path
        fill="#F5C451"
        d="m14.35 32.5 8.2-19h3.25l8.2 19h-5.2l-1.32-3.45h-6.7l-1.3 3.45h-5.13Zm8.03-7.65h3.48l-1.74-4.66-1.74 4.66Z"
      />
    </svg>
  );
}

interface AfeluLogoProps {
  className?: string;
  href?: string;
  compact?: boolean;
  tone?: LogoTone;
}

export function AfeluLogo({
  className,
  href = '/',
  compact = false,
  tone = 'dark',
}: AfeluLogoProps) {
  const light = tone === 'light';

  return (
    <Link
      href={href}
      className={cn('inline-flex items-center gap-3', className)}
      aria-label="Afelu home"
    >
      <AfeluMark className="size-10 shrink-0" tone={tone} />
      {!compact && (
        <span>
          <span
            className={cn(
              'block text-base font-bold leading-none tracking-[-0.025em]',
              light ? 'text-white' : 'text-emerald-950',
            )}
          >
            Afelu
          </span>
          <span
            className={cn(
              'mt-1 block text-[9px] font-semibold uppercase tracking-[0.17em]',
              light ? 'text-emerald-100/65' : 'text-emerald-700',
            )}
          >
            Speaks your language
          </span>
        </span>
      )}
    </Link>
  );
}
