'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ASSISTANT_NAME,
  ASSISTANT_TAGLINE,
  SUGGESTED_QUESTIONS,
  buildAssistantReply,
  type AssistantReply,
} from '@/lib/hybrid-transition/assistant';
import { getCompany } from '@/lib/hybrid-transition/data';
import { useHybridTransitionStore } from '@/lib/hybrid-transition/store';
import { trackMonetiMessageSent } from '@/lib/analytics/events';
import { ChevronDown, ChevronUp, MessageCircle, RotateCcw, Send } from 'lucide-react';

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

function TurnBubble({ turn }: { turn: ChatTurn }) {
  if (turn.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[90%] break-words rounded-2xl rounded-br-md bg-orange-600 px-3 py-2 text-sm text-white sm:max-w-[85%]">
          {turn.text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full justify-start">
      <div className="w-full max-w-full space-y-2 break-words rounded-2xl rounded-bl-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm sm:w-auto sm:max-w-[95%]">
        <p className="break-words">{turn.text}</p>
        {turn.reply?.href && turn.reply.ctaLabel && (
          <Link
            href={turn.reply.href}
            className="flex min-h-11 w-full items-center justify-center rounded-lg bg-orange-600 px-3 py-2 text-xs font-medium text-white hover:bg-orange-700 sm:inline-flex sm:w-auto"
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
                  className="inline-flex min-h-11 items-center rounded-md border border-orange-200 bg-orange-50 px-2 py-2 text-xs font-medium text-orange-800 hover:bg-orange-100"
                >
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function HybridMoneti() {
  const companyId = useHybridTransitionStore((s) => s.companyId);
  const company = getCompany(companyId);
  const [open, setOpen] = useState(true);
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reply = buildAssistantReply('', companyId);
    setTurns([
      {
        id: nextTurnId('a'),
        role: 'assistant',
        text: `I'm ${ASSISTANT_NAME} for ${company.name}. ${ASSISTANT_TAGLINE}.`,
        reply,
      },
    ]);
  }, [companyId, company.name]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [turns, open]);

  function ask(question: string) {
    const q = question.trim();
    if (!q) return;
    trackMonetiMessageSent(company.name);
    const reply = buildAssistantReply(q, companyId);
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

  return (
    <Card className="mb-6 border-orange-100 shadow-sm sm:mb-8">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageCircle className="h-4 w-4 text-orange-600" aria-hidden />
              {ASSISTANT_NAME}
            </CardTitle>
            <CardDescription className="mt-1">
              {ASSISTANT_TAGLINE} · {company.name}
            </CardDescription>
          </div>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="Reset conversation"
              onClick={() => {
                const reply = buildAssistantReply('', companyId);
                setTurns([
                  {
                    id: nextTurnId('a'),
                    role: 'assistant',
                    text: `I'm ${ASSISTANT_NAME} for ${company.name}. Ask about margin, packaging, or migration.`,
                    reply,
                  },
                ]);
              }}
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
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => ask(q)}
                className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-left text-xs font-medium text-orange-800 hover:bg-orange-100"
              >
                {q}
              </button>
            ))}
          </div>
          <div className="max-h-64 space-y-2 overflow-y-auto rounded-lg border border-gray-100 bg-gray-50/80 p-3">
            {turns.map((t) => (
              <TurnBubble key={t.id} turn={t} />
            ))}
            <div ref={bottomRef} />
          </div>
          <form onSubmit={onSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask Moneti about ${company.name} hybrid transition…`}
              aria-label="Ask Moneti"
            />
            <Button type="submit" aria-label="Send" className="bg-orange-600 hover:bg-orange-700">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      )}
    </Card>
  );
}
