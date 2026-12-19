'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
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
} from '@/lib/assistant';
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
        <div className="max-w-[90%] break-words rounded-2xl rounded-br-md bg-indigo-600 px-3 py-2 text-sm text-white sm:max-w-[85%]">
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
            className="flex min-h-11 w-full items-center justify-center rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700 sm:inline-flex sm:w-auto sm:justify-start"
          >
            {turn.reply.ctaLabel} →
          </Link>
        )}
        {turn.reply?.related && turn.reply.related.length > 0 && !turn.reply.href && (
          <ul className="flex flex-wrap gap-2 pt-1">
            {turn.reply.related.map((r) => (
              <li key={r.href + r.title} className="max-w-full">
                <Link
                  href={r.href}
                  className="inline-flex min-h-11 max-w-full items-center break-words rounded-md border border-indigo-200 bg-indigo-50 px-2 py-2 text-xs font-medium text-indigo-800 hover:bg-indigo-100"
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
              <li key={step} className="break-words">
                {step.replace(/^\d+\.\s*/, '')}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

export function DashboardAssistant() {
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [collapsed, setCollapsed] = useState(false);
  const latestAnswerRef = useRef<HTMLDivElement>(null);
  const scrollTokenRef = useRef(0);

  // Latest exchange = last user + assistant pair; older turns scroll separately on mobile.
  const olderTurns = turns.length > 2 ? turns.slice(0, -2) : [];
  const latestTurns = turns.length > 2 ? turns.slice(-2) : turns;
  const latestAssistant = [...latestTurns].reverse().find((t) => t.role === 'assistant');

  useEffect(() => {
    if (!latestAssistant || scrollTokenRef.current === 0) return;
    // Client-only page scroll so the new answer starts in view (no SSR Date/random).
    latestAnswerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [latestAssistant?.id]);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    trackMonetiMessageSent('Baseten');
    const reply = buildAssistantReply(q);
    scrollTokenRef.current += 1;
    setTurns((prev) => {
      const next: ChatTurn[] = [
        ...prev,
        { id: nextTurnId('u'), role: 'user', text: q },
        { id: nextTurnId('a'), role: 'assistant', text: reply.answer, reply },
      ];
      return next.slice(-8);
    });
    setInput('');
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  const threadShell = (children: ReactNode) => (
    <div className="space-y-3 overflow-x-hidden rounded-lg border border-gray-100 bg-gray-50/80 p-3 sm:max-h-96 sm:overflow-y-auto">
      {children}
    </div>
  );

  return (
    <Card className="mb-6 w-full max-w-full border-indigo-100 shadow-sm sm:mb-8">
      <CardHeader className="p-4 pb-3 sm:p-6 sm:pb-3">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageCircle className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden />
              {ASSISTANT_NAME}
            </CardTitle>
            <CardDescription className="mt-1 text-xs sm:text-sm">
              Hi, I&apos;m {ASSISTANT_NAME}, {ASSISTANT_TAGLINE} — client-side, no API keys.
            </CardDescription>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            {turns.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Clear conversation"
                className="min-h-11 min-w-11 px-2 sm:px-2.5"
                onClick={() => setTurns([])}
              >
                <RotateCcw className="h-3.5 w-3.5 sm:mr-1" />
                <span className="hidden sm:inline">Clear</span>
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="min-h-11 min-w-11 px-2"
              aria-label={collapsed ? 'Expand assistant' : 'Collapse assistant'}
              onClick={() => setCollapsed((c) => !c)}
            >
              {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>

      {!collapsed && (
        <CardContent className="space-y-3 px-4 pb-4 sm:space-y-4 sm:px-6 sm:pb-6">
          <form onSubmit={onSubmit} className="flex items-stretch gap-2">
            <div className="min-w-0 flex-1">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Moneti — e.g. 'Who are our best cross-sell opportunities?'"
                aria-label={`Ask ${ASSISTANT_NAME}`}
                className="min-h-11 text-base"
              />
            </div>
            <Button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send question"
              className="min-h-11 min-w-11 shrink-0 px-3"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>

          {turns.length === 0 && (
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5 [scrollbar-width:thin]">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => ask(q)}
                  className="min-h-11 shrink-0 whitespace-nowrap rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-2 text-xs font-medium text-indigo-800 hover:bg-indigo-100"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {turns.length > 0 &&
            threadShell(
              <>
                {olderTurns.length > 0 && (
                  <div
                    className="max-h-28 space-y-3 overflow-y-auto overflow-x-hidden border-b border-gray-100 pb-3 sm:max-h-40"
                    aria-label="Earlier messages"
                  >
                    {olderTurns.map((turn) => (
                      <TurnBubble key={turn.id} turn={turn} />
                    ))}
                  </div>
                )}
                <div
                  ref={latestAnswerRef}
                  data-latest-answer
                  className="space-y-3"
                >
                  {latestTurns.map((turn) => (
                    <TurnBubble key={turn.id} turn={turn} />
                  ))}
                </div>
              </>
            )}
        </CardContent>
      )}
    </Card>
  );
}
