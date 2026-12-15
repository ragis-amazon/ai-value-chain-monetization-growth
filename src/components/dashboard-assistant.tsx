'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  SUGGESTED_QUESTIONS,
  buildAssistantReply,
  type AssistantReply,
} from '@/lib/assistant';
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

export function DashboardAssistant() {
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [collapsed, setCollapsed] = useState(false);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    const reply = buildAssistantReply(q);
    setTurns((prev) => {
      const next: ChatTurn[] = [
        ...prev,
        { id: nextTurnId('u'), role: 'user', text: q },
        { id: nextTurnId('a'), role: 'assistant', text: reply.answer, reply },
      ];
      // Keep last few turns (4 pairs ≈ 8 messages)
      return next.slice(-8);
    });
    setInput('');
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <Card className="mb-6 w-full max-w-full border-indigo-100 shadow-sm sm:mb-8">
      <CardHeader className="p-4 pb-3 sm:p-6 sm:pb-3">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageCircle className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden />
              Ask the demo
            </CardTitle>
            <CardDescription className="mt-1 text-xs sm:text-sm">
              Client-side guide to every screen — no API keys. Ask where to click next.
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
          {/* Input first so it stays above the fold / above floating bars on mobile */}
          <form onSubmit={onSubmit} className="flex items-stretch gap-2">
            <div className="min-w-0 flex-1">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything — e.g. 'How do I create a quote?'"
                aria-label="Ask the demo"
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

          {/* Compact horizontal chip row; hide once chatting to save vertical space */}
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

          {turns.length > 0 && (
            <div className="max-h-[min(36vh,14rem)] space-y-3 overflow-y-auto overflow-x-hidden rounded-lg border border-gray-100 bg-gray-50/80 p-3 sm:max-h-72">
              {turns.map((turn) =>
                turn.role === 'user' ? (
                  <div key={turn.id} className="flex justify-end">
                    <div className="max-w-[90%] break-words rounded-2xl rounded-br-md bg-indigo-600 px-3 py-2 text-sm text-white sm:max-w-[85%]">
                      {turn.text}
                    </div>
                  </div>
                ) : (
                  <div key={turn.id} className="flex w-full justify-start">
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
                      {turn.reply?.kind !== 'fallback' &&
                        turn.reply?.steps &&
                        turn.reply.steps.length > 0 && (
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
                )
              )}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}
