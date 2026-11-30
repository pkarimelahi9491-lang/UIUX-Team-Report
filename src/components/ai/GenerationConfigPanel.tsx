'use client';

import { useProjectStore } from '@/lib/store/project-store';
import type { GenerationMode, VisualStrategy, VisualStyle } from '@/types';
import {
  Zap,
  Route,
  Sliders,
  Sparkles,
  Image as ImageIcon,
  BarChart3,
  Layout,
  Eye,
  Layers,
} from 'lucide-react';

export function GenerationConfigPanel() {
  const {
    currentProject,
    generationMode,
    setGenerationMode,
    visualStrategy,
    setVisualStrategy,
    visualStyle,
    setVisualStyle,
    generateCatalog,
    isGenerating,
  } = useProjectStore();

  const products = currentProject?.products || [];
  const hasProducts = products.length > 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">Generate Catalog</h2>
        <p className="text-[#8888aa]">
          Configure how AI builds your catalog. Click Generate when ready.
        </p>
      </div>

      {/* Product summary */}
      <div className="glass rounded-xl p-4">
        <div className="flex items-center gap-6 text-sm">
          <span className="text-[#8888aa]">
            <strong className="text-white">{products.length}</strong> product{products.length !== 1 ? 's' : ''}
          </span>
          {products.map((p) => (
            <span key={p.id} className="text-[#8888aa]">
              {p.name}: <strong className="text-white">{p.features.length}</strong> features,{' '}
              <strong className="text-white">{p.benefits.length}</strong> benefits,{' '}
              <strong className="text-white">{p.specifications.length}</strong> specs
            </span>
          ))}
        </div>
      </div>

      {/* Generation Mode */}
      <div className="glass rounded-xl p-6 space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[#4263eb]" />
          Generation Mode
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              id: 'fast' as GenerationMode,
              icon: Zap,
              label: 'Fast',
              desc: 'AI makes all decisions automatically',
              color: '#20c997',
            },
            {
              id: 'guided' as GenerationMode,
              icon: Route,
              label: 'Guided',
              desc: 'Approve page plan & visual concepts before generation',
              color: '#4263eb',
            },
            {
              id: 'manual' as GenerationMode,
              icon: Sliders,
              label: 'Manual',
              desc: 'Full control over every step',
              color: '#f06595',
            },
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => setGenerationMode(mode.id)}
              className={`p-4 rounded-xl text-left transition-all border ${
                generationMode === mode.id
                  ? 'border-[rgba(66,99,235,0.4)] bg-[rgba(66,99,235,0.1)]'
                  : 'border-[rgba(255,255,255,0.06)] glass hover:bg-[rgba(255,255,255,0.04)]'
              }`}
            >
              <mode.icon className="w-5 h-5 mb-2" style={{ color: mode.color }} />
              <div className="font-medium text-sm mb-1">{mode.label}</div>
              <div className="text-xs text-[#8888aa]">{mode.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Visual Strategy */}
      <div className="glass rounded-xl p-6 space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-[#748ffc]" />
          Visual Strategy
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            {
              id: 'benefit-based' as VisualStrategy,
              label: 'Benefit-Based',
              desc: 'Visuals communicate customer benefits',
            },
            {
              id: 'lifestyle' as VisualStrategy,
              label: 'Lifestyle',
              desc: 'Show products in real-life contexts',
            },
            {
              id: 'technical' as VisualStrategy,
              label: 'Technical',
              desc: 'Feature-focused technical visuals',
            },
            {
              id: 'feature-explanation' as VisualStrategy,
              label: 'Feature Explanation',
              desc: 'Visuals that explain how features work',
            },
          ].map((strategy) => (
            <button
              key={strategy.id}
              onClick={() => setVisualStrategy(strategy.id)}
              className={`p-3 rounded-xl text-left transition-all border ${
                visualStrategy === strategy.id
                  ? 'border-[rgba(66,99,235,0.4)] bg-[rgba(66,99,235,0.1)]'
                  : 'border-[rgba(255,255,255,0.06)] hover:bg-[rgba(255,255,255,0.04)]'
              }`}
            >
              <div className="font-medium text-sm">{strategy.label}</div>
              <div className="text-xs text-[#8888aa]">{strategy.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Visual Style */}
      <div className="glass rounded-xl p-6 space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <Layout className="w-4 h-4 text-[#9775fa]" />
          Visual Style
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'premium-product' as VisualStyle, label: 'Premium Product', color: '#4263eb' },
            { id: 'lifestyle' as VisualStyle, label: 'Lifestyle', color: '#20c997' },
            { id: 'commercial-advertising' as VisualStyle, label: 'Commercial', color: '#f06595' },
            { id: 'minimal-graphic' as VisualStyle, label: 'Minimal', color: '#8888aa' },
            { id: 'infographic' as VisualStyle, label: 'Infographic', color: '#ff922b' },
            { id: 'technical-3d' as VisualStyle, label: 'Technical 3D', color: '#9775fa' },
          ].map((style) => (
            <button
              key={style.id}
              onClick={() => setVisualStyle(style.id)}
              className={`p-3 rounded-xl text-left transition-all border ${
                visualStyle === style.id
                  ? 'border-[rgba(66,99,235,0.4)] bg-[rgba(66,99,235,0.1)]'
                  : 'border-[rgba(255,255,255,0.06)] hover:bg-[rgba(255,255,255,0.04)]'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: style.color }} />
                <span className="font-medium text-sm">{style.label}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex justify-center pt-4">
        <button
          onClick={generateCatalog}
          disabled={!hasProducts || isGenerating}
          className="group relative flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-[#4263eb] to-[#3b5bdb] rounded-2xl text-white font-bold text-lg hover:shadow-[0_0_40px_rgba(66,99,235,0.5)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate Catalog
            </>
          )}
        </button>
      </div>

      {!hasProducts && (
        <p className="text-center text-sm text-[#8888aa]">
          Add products in the Upload step before generating.
        </p>
      )}
    </div>
  );
}
