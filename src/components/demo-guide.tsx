'use client';

import { useStore } from '@/lib/store';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, RotateCcw, Play, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export function DemoGuide() {
  const {
    demoSteps,
    currentStepIndex,
    demoMode,
    nextStep,
    prevStep,
    goToStep,
    resetDemo,
    setDemoMode,
  } = useStore();

  const currentStep = demoSteps[currentStepIndex];

  if (!demoMode) {
    return (
      <div className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] right-3 z-50 flex max-w-[calc(100vw-1.5rem)] flex-col items-end gap-2 sm:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:right-4">
        <Link href="/walkthrough" className="max-w-full">
          <Button
            variant="outline"
            size="sm"
            className="min-h-11 max-w-full bg-white px-3 text-xs shadow-lg sm:text-sm"
          >
            <span className="truncate">Executive walkthrough</span>
          </Button>
        </Link>
        <Button
          onClick={() => setDemoMode(true)}
          size="sm"
          className="min-h-11 px-3 shadow-lg"
        >
          <Play className="mr-2 h-4 w-4 shrink-0" />
          Start Demo
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 max-w-[100vw] overflow-x-hidden border-t border-gray-200 bg-white shadow-lg pb-[env(safe-area-inset-bottom,0px)]">
      <div className="mx-auto max-w-7xl space-y-1.5 px-2 py-1.5 sm:px-4 sm:py-3 md:space-y-0">
        <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:justify-between md:gap-4">
          {/* Progress — horizontal scroll */}
          <div
            className="flex max-w-full items-center gap-1 overflow-x-auto [scrollbar-width:thin] md:shrink-0 md:overflow-visible"
            aria-label="Guided walkthrough steps"
          >
            <span className="sr-only">Steps</span>
            {demoSteps.map((step, index) => (
              <button
                key={step.id}
                type="button"
                onClick={() => goToStep(index)}
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-medium transition-all',
                  index === currentStepIndex
                    ? 'bg-indigo-600 text-white'
                    : step.completed
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                )}
              >
                {step.completed ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  index + 1
                )}
              </button>
            ))}
          </div>

          {/* Title + exit on one row for mobile reachability */}
          <div className="flex min-w-0 items-center gap-2 md:flex-1 md:mx-2">
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-baseline gap-2">
                <h4 className="truncate text-sm font-semibold text-gray-900">
                  {currentStep?.title}
                </h4>
                <span
                  className="shrink-0 text-[11px] font-medium text-gray-500"
                  aria-label="Guided demo step duration"
                >
                  {currentStep?.duration}
                </span>
              </div>
              <p className="hidden break-words text-xs text-gray-500 sm:line-clamp-1 md:block">
                {currentStep?.description}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="min-h-11 min-w-11 shrink-0 px-2 md:hidden"
              onClick={() => setDemoMode(false)}
              title="Exit Demo Mode"
              aria-label="Exit demo mode"
            >
              ✕
            </Button>
          </div>

          {/* Navigation — wraps on narrow widths */}
          <div className="flex w-full max-w-full flex-wrap items-center gap-1.5 md:w-auto md:shrink-0 md:flex-nowrap">
            <Button
              variant="outline"
              size="sm"
              className="min-h-11 min-w-11 px-2"
              onClick={prevStep}
              disabled={currentStepIndex === 0}
              aria-label="Previous step"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <Link href={currentStep?.route || '/'} className="min-w-0 flex-1 basis-[min(100%,9rem)] sm:flex-none">
              <Button size="sm" className="min-h-11 w-full px-3 text-xs sm:w-auto sm:text-sm">
                Go to Screen
              </Button>
            </Link>

            <Button
              variant="outline"
              size="sm"
              className="min-h-11 min-w-11 px-2"
              onClick={nextStep}
              disabled={currentStepIndex === demoSteps.length - 1}
              aria-label="Next step"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="min-h-11 min-w-11 px-2"
              onClick={resetDemo}
              title="Reset Demo"
              aria-label="Reset demo"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="hidden min-h-11 min-w-11 px-2 md:inline-flex"
              onClick={() => setDemoMode(false)}
              title="Exit Demo Mode"
              aria-label="Exit demo mode"
            >
              ✕
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
