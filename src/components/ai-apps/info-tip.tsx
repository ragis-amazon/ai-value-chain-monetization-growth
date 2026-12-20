'use client';

import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { getAiAppsTip, type AiAppsGlossaryKey } from '@/lib/ai-apps/glossary';
import { useProduct } from '@/components/ai-apps/product-provider';
import { cn } from '@/lib/utils';

export function AiAppsInfoTip({
  tipKey,
  text,
  className,
  side = 'top',
}: {
  tipKey?: AiAppsGlossaryKey;
  text?: string;
  className?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
}) {
  const product = useProduct();
  const content = text ?? (tipKey ? getAiAppsTip(tipKey, product.id) : undefined);
  if (!content) return null;
  const label = tipKey ? `About ${tipKey.replace(/_/g, ' ')}` : 'More information';

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className={cn(
            'inline-flex shrink-0 items-center justify-center rounded text-gray-400',
            'hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500',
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

export function AiAppsHeaderWithTip({
  label,
  tipKey,
  text,
  className,
}: {
  label: React.ReactNode;
  tipKey?: AiAppsGlossaryKey;
  text?: string;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      <span>{label}</span>
      <AiAppsInfoTip tipKey={tipKey} text={text} />
    </span>
  );
}
