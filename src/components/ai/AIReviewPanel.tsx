'use client';

import { useState } from 'react';
import { useProjectStore } from '@/lib/store/project-store';
import type { ReviewCheck, ReviewSuggestion } from '@/types';
import {
  Check,
  AlertTriangle,
  XCircle,
  Sparkles,
  Wrench,
  ChevronRight,
  Shield,
  Eye,
  Palette,
  Type,
  Layout,
  Smartphone,
  MousePointer2,
} from 'lucide-react';

const CHECK_ICONS: Record<string, typeof Shield> = {
  'Visual Consistency': Eye,
  'Brand Consistency': Palette,
  'Content Hierarchy': Type,
  'Product Accuracy': Shield,
  'CTA Visibility': MousePointer2,
  'Readability': Type,
  'Mobile Responsiveness': Smartphone,
  'Repeated Content': Layout,
};

const SEVERITY_COLORS: Record<string, string> = {
  low: '#8888aa',
  medium: '#ff922b',
  high: '#f06595',
};

export function AIReviewPanel() {
  const { currentCatalog, aiReview, reviewCatalog } = useProjectStore();
  const [isReviewing, setIsReviewing] = useState(false);
  const [expandedSuggestion, setExpandedSuggestion] = useState<string | null>(null);

  const handleReview = async () => {
    setIsReviewing(true);
    await reviewCatalog();
    setIsReviewing(false);
  };

  if (!currentCatalog) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <p className="text-[#8888aa]">Generate a catalog first to review it.</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold mb-2">AI Design Review</h2>
          <p className="text-[#8888aa]">
            AI analyzes your catalog for quality, consistency, and effectiveness.
          </p>
        </div>
        <button
          onClick={handleReview}
          disabled={isReviewing}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#4263eb] rounded-xl text-white text-sm font-medium hover:bg-[#3b5bdb] transition-colors disabled:opacity-50"
        >
          {isReviewing ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Reviewing...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              {aiReview ? 'Re-run Review' : 'Run Review'}
            </>
          )}
        </button>
      </div>

      {aiReview && (
        <div className="space-y-6">
          {/* Overall Score */}
          <div className="glass rounded-xl p-6">
            <div className="flex items-center gap-6">
              <div className="relative w-24 h-24">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <circle
                    cx="18"
                    cy="18"
                    r="15.9"
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="3"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="15.9"
                    fill="none"
                    stroke={
                      aiReview.overallScore >= 80
                        ? '#20c997'
                        : aiReview.overallScore >= 60
                          ? '#ff922b'
                          : '#f06595'
                    }
                    strokeWidth="3"
                    strokeDasharray={`${aiReview.overallScore} 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold">
                    {aiReview.overallScore}
                  </span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-1">
                  Overall Score: {aiReview.overallScore}/100
                </h3>
                <p className="text-sm text-[#8888aa]">
                  {aiReview.overallScore >= 80
                    ? 'Your catalog is looking great! A few minor improvements suggested.'
                    : aiReview.overallScore >= 60
                      ? 'Good foundation with room for improvement.'
                      : 'Several areas need attention for a professional result.'}
                </p>
              </div>
            </div>
          </div>

          {/* Check Results */}
          <div className="glass rounded-xl p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#4263eb]" />
              Quality Checks
            </h3>
            <div className="space-y-2">
              {aiReview.checks.map((check, idx) => {
                const Icon = CHECK_ICONS[check.name] || Shield;
                return (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3 rounded-lg bg-[rgba(255,255,255,0.02)]"
                  >
                    <Icon className="w-4 h-4 text-[#8888aa] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium">{check.name}</div>
                      <div className="text-xs text-[#8888aa]">{check.message}</div>
                    </div>
                    <div className="shrink-0">
                      {check.status === 'pass' && (
                        <Check className="w-5 h-5 text-[#20c997]" />
                      )}
                      {check.status === 'warning' && (
                        <AlertTriangle className="w-5 h-5 text-[#ff922b]" />
                      )}
                      {check.status === 'fail' && (
                        <XCircle className="w-5 h-5 text-red-400" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Suggestions */}
          <div className="glass rounded-xl p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#748ffc]" />
              AI Suggestions ({aiReview.suggestions.length})
            </h3>
            <div className="space-y-3">
              {aiReview.suggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className="p-4 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.04)]"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-2 h-2 rounded-full mt-2 shrink-0"
                      style={{
                        backgroundColor:
                          SEVERITY_COLORS[suggestion.severity],
                      }}
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-[rgba(255,255,255,0.05)] text-[#8888aa] capitalize">
                          {suggestion.type}
                        </span>
                        <span
                          className="text-xs capitalize"
                          style={{
                            color: SEVERITY_COLORS[suggestion.severity],
                          }}
                        >
                          {suggestion.severity} priority
                        </span>
                        {suggestion.pageId && (
                          <span className="text-xs text-[#555]">
                            → Page {suggestion.pageId}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#ccc]">{suggestion.message}</p>
                    </div>
                    {suggestion.canAutoFix && (
                      <button className="flex items-center gap-1 px-3 py-1.5 text-xs bg-[#4263eb]/20 text-[#748ffc] rounded-lg hover:bg-[#4263eb]/30 transition-colors shrink-0">
                        <Sparkles className="w-3 h-3" />
                        Fix with AI
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-center gap-3 pt-4">
            <button className="flex items-center gap-2 px-5 py-2.5 glass rounded-xl text-sm text-[#8888aa] hover:text-white transition-colors">
              <Sparkles className="w-4 h-4" />
              Fix All with AI
            </button>
            <button className="flex items-center gap-2 px-5 py-2.5 glass rounded-xl text-sm text-[#8888aa] hover:text-white transition-colors">
              Export Report
            </button>
          </div>
        </div>
      )}

      {!aiReview && !isReviewing && (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-[rgba(66,99,235,0.1)] flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-[#4263eb]" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Ready to Review</h3>
          <p className="text-sm text-[#8888aa] max-w-md mx-auto">
            Click &quot;Run Review&quot; and AI will analyze your catalog for visual
            consistency, brand compliance, content hierarchy, readability, and
            more.
          </p>
        </div>
      )}
    </div>
  );
}
