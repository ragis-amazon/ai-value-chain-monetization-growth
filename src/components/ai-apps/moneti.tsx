'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ASSISTANT_NAME,
  assistantTagline,
  buildAssistantReply,
  suggestedQuestionsFor,
  type AssistantReply,
} from '@/lib/ai-apps/assistant';
import { useProduct } from '@/components/ai-apps/product-provider';
import { trackMonetiMessageSent } from '@/lib/analytics/events';
import { ChevronDown, ChevronUp, MessageCircle, RotateCcw, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  reply?: AssistantReply;
}

let turnSeq = 0;
function nextTurnId(prefix: string): string {
  turnSeq += 1;
  return `${prefix}-${turnSeq}`;
}

function TurnBubble({
  turn,
  accent,
}: {
  turn: ChatTurn;
  accent: 'teal' | 'violet';
}) {
  const bubble =
    accent === 'violet'
      ? 'bg-violet-700'
      : 'bg-teal-700';
  const cta =
    accent === 'violet'
      ? 'bg-violet-700 hover:bg-violet-800'
      : 'bg-teal-700 hover:bg-teal-800';
  const chip =
    accent === 'violet'
      ? 'border-violet-200 bg-violet-50 text-violet-900 hover:bg-violet-100'
      : 'border-teal-200 bg-teal-50 text-teal-900 hover:bg-teal-100';

  if (turn.role === 'user') {
    return (
      <div className="flex justify-end">
        <div
          className={cn(
            'max-w-[90%] break-words rounded-2xl rounded-br-md px-3 py-2 text-sm text-white sm:max-w-[85%]',
            bubble
          )}
        >
          {turn.text}
        </div>
      </div>
    );
  }
  return (
    <div className="flex w-full justify-start">
      <div className="w-full max-w-full space-y-2 break-words rounded-2xl rounded-bl-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm sm:max-w-[95%]">
        <p className="break-words">{turn.text}</p>
        {turn.reply?.href && turn.reply.ctaLabel && (
          <Link
            href={turn.reply.href}
            className={cn(
              'flex min-h-11 w-full items-center justify-center rounded-lg px-3 py-2 text-xs font-medium text-white sm:inline-flex sm:w-auto',
              cta
            )}
          >
            {turn.reply.ctaLabel} →
          </Link>
        )}
        {turn.reply?.related && turn.reply.related.length > 0 && !turn.reply.href && (
          <ul className="flex flex-wrap gap-2 pt-1">
            {turn.reply.related.map((r) => (
              <li key={r.href + r.title}>
                <Link
                  href={r.href}
                  className={cn(
                    'inline-flex min-h-11 items-center rounded-md border px-2 py-2 text-xs font-medium',
                    chip
                  )}
                >
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
        {turn.reply?.kind !== 'fallback' && turn.reply?.steps && turn.reply.steps.length > 0 && (
          <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-gray-600">
            {turn.reply.steps.map((step) => (
              <li key={step}>{step.replace(/^\d+\.\s*/, '')}</li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

export function AiAppsMoneti() {
  const product = useProduct();
  const tagline = assistantTagline(product.id);
  const suggestions = suggestedQuestionsFor(product.id);
  const [open, setOpen] = useState(true);
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>(() => [
    {
      id: nextTurnId('a'),
      role: 'assistant',
      text: `I'm ${ASSISTANT_NAME} — ${tagline}. Ask about inverted seats, hybrid packaging, or budgets.`,
      reply: buildAssistantReply('', product.id),
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [turns, open]);

  function ask(question: string) {
    const q = question.trim();
    if (!q) return;
    trackMonetiMessageSent(product.name);
    const reply = buildAssistantReply(q, product.id);
    setTurns((prev) => [
      ...prev,
      { id: nextTurnId('u'), role: 'user', text: q },
      { id: nextTurnId('a'), role: 'assistant', text: reply.answer, reply },
    ]);
    setInput('');
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    ask(input);
  }

  const accentBorder =
    product.accent === 'violet' ? 'border-violet-100' : 'border-teal-100';
  const accentIcon =
    product.accent === 'violet' ? 'text-violet-700' : 'text-teal-700';
  const accentChip =
    product.accent === 'violet'
      ? 'border-violet-200 bg-violet-50 text-violet-900 hover:bg-violet-100'
      : 'border-teal-200 bg-teal-50 text-teal-900 hover:bg-teal-100';
  const accentBtn =
    product.accent === 'violet'
      ? 'bg-violet-700 hover:bg-violet-800'
      : 'bg-teal-700 hover:bg-teal-800';

  return (
    <Card className={cn('mb-6 shadow-sm sm:mb-8', accentBorder)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageCircle className={cn('h-4 w-4', accentIcon)} aria-hidden />
              {ASSISTANT_NAME}
            </CardTitle>
            <CardDescription className="mt-1">{tagline}</CardDescription>
          </div>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="Reset conversation"
              onClick={() =>
                setTurns([
                  {
                    id: nextTurnId('a'),
                    role: 'assistant',
                    text: `I'm ${ASSISTANT_NAME} — ask about inverted seats, budgets, or Dec 17 ${product.name} rates.`,
                    reply: buildAssistantReply('', product.id),
                  },
                ])
              }
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={open ? 'Collapse Moneti' : 'Expand Moneti'}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      {open && (
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {suggestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => ask(q)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-left text-xs font-medium',
                  accentChip
                )}
              >
                {q}
              </button>
            ))}
          </div>
          <div className="max-h-64 space-y-2 overflow-y-auto rounded-lg border border-gray-100 bg-gray-50/80 p-3">
            {turns.map((t) => (
              <TurnBubble key={t.id} turn={t} accent={product.accent} />
            ))}
            <div ref={bottomRef} />
          </div>
          <form onSubmit={onSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask Moneti about ${product.name} monetization…`}
              aria-label="Ask Moneti"
            />
            <Button type="submit" aria-label="Send" className={accentBtn}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      )}
    </Card>
  );
}
