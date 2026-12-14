'use client';

import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { GLOSSARY, type GlossaryKey } from '@/lib/glossary';
import { cn } from '@/lib/utils';

interface InfoTipProps {
  /** Glossary key — preferred for consistent wording across pages */
  tipKey?: GlossaryKey;
  /** Inline override when a glossary key is not appropriate */
  text?: string;
  className?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

export function InfoTip({ tipKey, text, className, side = 'top' }: InfoTipProps) {
  const content = text ?? (tipKey ? GLOSSARY[tipKey] : undefined);
  if (!content) return null;

  const label = tipKey
    ? `About ${tipKey.replace(/_/g, ' ')}`
    : 'More information';

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className={cn(
            'inline-flex shrink-0 items-center justify-center rounded text-gray-400',
            'hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1',
            className
          )}
          aria-label={label}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent side={side}>{content}</TooltipContent>
    </Tooltip>
  );
}

interface HeaderWithTipProps {
  label: React.ReactNode;
  tipKey?: GlossaryKey;
  text?: string;
  className?: string;
  tipClassName?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

/** Inline label + info tip for table headers, KPI titles, chart titles, and form labels. */
export function HeaderWithTip({
  label,
  tipKey,
  text,
  className,
  tipClassName,
  side = 'top',
}: HeaderWithTipProps) {
  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      <span>{label}</span>
      <InfoTip tipKey={tipKey} text={text} className={tipClassName} side={side} />
    </span>
  );
}
