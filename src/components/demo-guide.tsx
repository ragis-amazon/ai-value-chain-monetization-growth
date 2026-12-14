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
      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
        <Link href="/walkthrough">
          <Button variant="outline" size="sm" className="shadow-lg bg-white">
            Executive walkthrough
          </Button>
        </Link>
        <Button
          onClick={() => setDemoMode(true)}
          size="sm"
          className="shadow-lg"
        >
          <Play className="w-4 h-4 mr-2" />
          Start Demo
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Progress Indicator */}
          <div className="flex items-center space-x-2" aria-label="Guided walkthrough steps">
            <span className="sr-only">Steps</span>
            <span className="text-xs text-gray-500 mr-1" aria-hidden="true">Steps</span>
            {demoSteps.map((step, index) => (
              <button
                key={step.id}
                onClick={() => goToStep(index)}
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all',
                  index === currentStepIndex
                    ? 'bg-indigo-600 text-white scale-110'
                    : step.completed
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                )}
              >
                {step.completed ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  index + 1
                )}
              </button>
            ))}
          </div>

          {/* Current Step Info */}
          <div className="flex-1 mx-6">
            <div className="flex items-center space-x-3">
              <span
                className="text-xs font-medium text-gray-500"
                aria-label="Guided demo step duration"
              >
                Guided walkthrough · {currentStep?.duration}
              </span>
              <div>
                <h4 className="font-semibold text-gray-900 text-sm">
                  {currentStep?.title}
                </h4>
                <p className="text-xs text-gray-500">{currentStep?.description}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={prevStep}
              disabled={currentStepIndex === 0}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            
            <Link href={currentStep?.route || '/'}>
              <Button size="sm">
                Go to Screen
              </Button>
            </Link>
            
            <Button
              variant="outline"
              size="sm"
              onClick={nextStep}
              disabled={currentStepIndex === demoSteps.length - 1}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>

            <div className="w-px h-6 bg-gray-200 mx-2" />

            <Button
              variant="ghost"
              size="sm"
              onClick={resetDemo}
              title="Reset Demo"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDemoMode(false)}
              title="Exit Demo Mode"
            >
              ✕
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
