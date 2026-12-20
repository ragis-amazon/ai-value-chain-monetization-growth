'use client';

import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { FRONTIER_GLOSSARY, type FrontierGlossaryKey } from '@/lib/frontier/glossary';
import { cn } from '@/lib/utils';

interface FrontierInfoTipProps {
  tipKey?: FrontierGlossaryKey;
  text?: string;
  className?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

export function FrontierInfoTip({
  tipKey,
  text,
  className,
  side = 'top',
}: FrontierInfoTipProps) {
  const content = text ?? (tipKey ? FRONTIER_GLOSSARY[tipKey] : undefined);
  if (!content) return null;

  const label = tipKey ? `About ${tipKey.replace(/_/g, ' ')}` : 'More information';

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

interface FrontierHeaderWithTipProps {
  label: React.ReactNode;
  tipKey?: FrontierGlossaryKey;
  text?: string;
  className?: string;
}

export function FrontierHeaderWithTip({
  label,
  tipKey,
  text,
  className,
}: FrontierHeaderWithTipProps) {
  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      <span>{label}</span>
      <FrontierInfoTip tipKey={tipKey} text={text} />
    </span>
  );
}
