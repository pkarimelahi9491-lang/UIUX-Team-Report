'use client';

import { useProjectStore } from '@/lib/store/project-store';
import { GENERATION_STEPS, GENERATION_STEP_LABELS } from '@/types';
import type { GenerationStep } from '@/types';
import { Check, Loader, Circle, ArrowRight } from 'lucide-react';

export function GenerationProgressPanel() {
  const { generationProgress, isGenerating, currentCatalog } = useProjectStore();

  if (!isGenerating && generationProgress.length === 0 && !currentCatalog) {
    return null;
  }

  const getStepStatus = (
    step: GenerationStep
  ): 'complete' | 'active' | 'pending' => {
    const prog = generationProgress.find((p) => p.step === step);
    if (prog?.status === 'complete') return 'complete';
    if (prog?.status === 'active') return 'active';
    return 'pending';
  };

  const overallProgress =
    generationProgress.length > 0
      ? Math.round(
          generationProgress.reduce((sum, p) => sum + p.progress, 0) /
            generationProgress.length
        )
      : 0;

  const activeMessage = generationProgress.find(
    (p) => p.status === 'active'
  )?.message;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Progress bar */}
      <div className="glass rounded-xl p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">
            {isGenerating ? 'Generating Catalog...' : currentCatalog ? 'Generation Complete' : 'Generation Paused'}
          </h3>
          <span className="text-sm text-[#8888aa]">{overallProgress}%</span>
        </div>
        <div className="w-full h-2 bg-[rgba(255,255,255,0.06)] rounded-full overflow-hidden">
          <div
            className="h-full progress-bar rounded-full transition-all duration-500"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
        {activeMessage && (
          <p className="text-sm text-[#8888aa] mt-3">{activeMessage}</p>
        )}
      </div>

      {/* Step list */}
      <div className="glass rounded-xl p-6">
        <h4 className="text-sm font-semibold text-[#8888aa] uppercase tracking-wider mb-4">
          Pipeline Steps
        </h4>
        <div className="space-y-2">
          {GENERATION_STEPS.map((step, idx) => {
            const status = getStepStatus(step);
            return (
              <div
                key={step}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                  status === 'active'
                    ? 'bg-[rgba(66,99,235,0.1)] step-active'
                    : status === 'complete'
                      ? 'bg-[rgba(32,201,151,0.05)]'
                      : ''
                }`}
              >
                <div className="w-6 h-6 flex items-center justify-center shrink-0">
                  {status === 'complete' ? (
                    <Check className="w-4 h-4 text-[#20c997]" />
                  ) : status === 'active' ? (
                    <Loader className="w-4 h-4 text-[#4263eb] animate-spin" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#555]" />
                  )}
                </div>
                <span
                  className={`text-sm ${
                    status === 'complete'
                      ? 'text-[#20c997]'
                      : status === 'active'
                        ? 'text-white font-medium'
                        : 'text-[#555]'
                  }`}
                >
                  {GENERATION_STEP_LABELS[step]}
                </span>
                {idx < GENERATION_STEPS.length - 1 && (
                  <ArrowRight className="w-3 h-3 text-[#333] ml-auto" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Completion summary */}
      {currentCatalog && (
        <div className="glass rounded-xl p-6 border border-[rgba(32,201,151,0.2)]">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[rgba(32,201,151,0.15)] flex items-center justify-center">
              <Check className="w-5 h-5 text-[#20c997]" />
            </div>
            <div>
              <h3 className="font-semibold text-[#20c997]">Catalog Generated</h3>
              <p className="text-sm text-[#8888aa]">Your catalog is ready for review</p>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {[
              { label: 'Pages', value: currentCatalog.stats.pageCount },
              { label: 'Visuals', value: currentCatalog.stats.visualCount },
              { label: 'Interactive', value: currentCatalog.stats.interactiveElements },
              { label: 'Products', value: currentCatalog.stats.productCount },
              { label: 'CTAs', value: currentCatalog.stats.ctaSections },
            ].map((stat) => (
              <div key={stat.label} className="text-center p-3 bg-[rgba(255,255,255,0.03)] rounded-lg">
                <div className="text-xl font-bold text-[#20c997]">{stat.value}</div>
                <div className="text-xs text-[#8888aa]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
