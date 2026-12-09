import type { ReactNode } from 'react';

interface SectionHeaderProps {
  /** Small label above the heading, e.g. "Our products". Optional. */
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Short intro paragraph under the heading. Optional. */
  intro?: ReactNode;
  /** Content shown on the right on wide screens, e.g. a "View all" link. */
  action?: ReactNode;
  /** Use on navy backgrounds. */
  tone?: 'light' | 'dark';
  /** Heading level; defaults to h2. */
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

/**
 * The site's one section-heading pattern: orange rule + small uppercase label,
 * a left-aligned heading, an optional intro, and a hairline underneath.
 */
export default function SectionHeader({
  eyebrow,
  title,
  intro,
  action,
  tone = 'light',
  as: Heading = 'h2',
  className = '',
}: SectionHeaderProps) {
  const dark = tone === 'dark';
  return (
    <div
      className={`flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 pb-8 border-b ${
        dark ? 'border-white/15' : 'border-nyati-navy/10'
      } ${className}`}
    >
      <div className="max-w-3xl">
        {eyebrow && (
          <div className="flex items-center gap-2.5 mb-4">
            <span className="block w-7 h-0.5 bg-nyati-orange" aria-hidden="true" />
            <span
              className={`text-xs font-bold tracking-[0.18em] uppercase ${dark ? 'text-white/80' : 'text-nyati-navy'}`}
            >
              {eyebrow}
            </span>
          </div>
        )}
        <Heading
          className={`text-2xl md:text-4xl font-bold leading-tight tracking-tight mb-0 ${
            dark ? 'text-white' : 'text-nyati-navy'
          }`}
        >
          {title}
        </Heading>
        {intro && (
          <p className={`mt-4 mb-0 text-base md:text-lg leading-relaxed ${dark ? 'text-white/75' : 'text-gray-600'}`}>
            {intro}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
