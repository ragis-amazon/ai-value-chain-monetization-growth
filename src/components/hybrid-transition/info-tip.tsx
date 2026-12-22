'use client';

import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { HYBRID_GLOSSARY, type HybridTipKey } from '@/lib/hybrid-transition/glossary';
import { cn } from '@/lib/utils';

export function HybridHeaderWithTip({
  label,
  tipKey,
  className,
}: {
  label: string;
  tipKey: HybridTipKey;
  className?: string;
}) {
  const tip = HYBRID_GLOSSARY[tipKey];
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span>{label}</span>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="inline-flex text-gray-400 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-1"
            aria-label={`About ${label}`}
          >
            <Info className="h-3.5 w-3.5" aria-hidden />
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs text-xs leading-relaxed">{tip}</TooltipContent>
      </Tooltip>
    </span>
  );
}
