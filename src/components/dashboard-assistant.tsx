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
    <Card className="mb-8 border-indigo-100 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageCircle className="h-4 w-4 text-indigo-600" aria-hidden />
              Ask the demo
            </CardTitle>
            <CardDescription className="mt-1">
              Client-side guide to every screen — no API keys. Ask where to click next.
            </CardDescription>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {turns.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Clear conversation"
                onClick={() => setTurns([])}
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                Clear
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={collapsed ? 'Expand assistant' : 'Collapse assistant'}
              onClick={() => setCollapsed((c) => !c)}
            >
              {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>

      {!collapsed && (
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => ask(q)}
                className="rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-1 text-xs font-medium text-indigo-800 hover:bg-indigo-100"
              >
                {q}
              </button>
            ))}
          </div>

          {turns.length > 0 && (
            <div className="max-h-80 space-y-3 overflow-y-auto rounded-lg border border-gray-100 bg-gray-50/80 p-3">
              {turns.map((turn) =>
                turn.role === 'user' ? (
                  <div key={turn.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-indigo-600 px-3 py-2 text-sm text-white">
                      {turn.text}
                    </div>
                  </div>
                ) : (
                  <div key={turn.id} className="flex justify-start">
                    <div className="max-w-[95%] space-y-2 rounded-2xl rounded-bl-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm">
                      <p>{turn.text}</p>
                      {turn.reply?.href && turn.reply.ctaLabel && (
                        <Link
                          href={turn.reply.href}
                          className="inline-flex items-center rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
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
                                className="inline-flex rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-800 hover:bg-indigo-100"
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
                        <ol className="list-decimal space-y-1 pl-4 text-xs text-gray-600">
                          {turn.reply.steps.map((step) => (
                            <li key={step}>{step.replace(/^\d+\.\s*/, '')}</li>
                          ))}
                        </ol>
                      )}
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          <form onSubmit={onSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything — e.g. 'How do I create a quote?'"
              aria-label="Ask the demo"
              className="flex-1"
            />
            <Button type="submit" disabled={!input.trim()} aria-label="Send question">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      )}
    </Card>
  );
}
