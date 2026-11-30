'use client';

import { useState } from 'react';
import { useProjectStore } from '@/lib/store/project-store';
import type { ProductFeature, ProductBenefit, ProductSpecification } from '@/types';
import {
  Plus,
  X,
  ArrowRight,
  ArrowLeft,
  Zap,
  Heart,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

interface Props {
  onNext: () => void;
}

export function ProductBriefForm({ onNext }: Props) {
  const { currentProject, updateProduct } = useProjectStore();
  const [selectedProductId, setSelectedProductId] = useState<string>(
    currentProject?.products[0]?.id || ''
  );
  const [expandedSection, setExpandedSection] = useState<string>('features');

  const product = currentProject?.products.find((p) => p.id === selectedProductId);

  if (!product) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <p className="text-[#8888aa]">
          No products added yet. Go back to Upload to add a product first.
        </p>
      </div>
    );
  }

  const handleAddFeature = () => {
    const newFeature: ProductFeature = {
      id: generateId(),
      name: '',
      description: '',
      priority: product.features.length + 1,
    };
    updateProduct(product.id, {
      features: [...product.features, newFeature],
    });
  };

  const handleUpdateFeature = (id: string, updates: Partial<ProductFeature>) => {
    updateProduct(product.id, {
      features: product.features.map((f) =>
        f.id === id ? { ...f, ...updates } : f
      ),
    });
  };

  const handleRemoveFeature = (id: string) => {
    updateProduct(product.id, {
      features: product.features.filter((f) => f.id !== id),
    });
  };

  const handleAddBenefit = () => {
    const newBenefit: ProductBenefit = {
      id: generateId(),
      name: '',
      explanation: '',
      priority: product.benefits.length + 1,
    };
    updateProduct(product.id, {
      benefits: [...product.benefits, newBenefit],
    });
  };

  const handleUpdateBenefit = (id: string, updates: Partial<ProductBenefit>) => {
    updateProduct(product.id, {
      benefits: product.benefits.map((b) =>
        b.id === id ? { ...b, ...updates } : b
      ),
    });
  };

  const handleRemoveBenefit = (id: string) => {
    updateProduct(product.id, {
      benefits: product.benefits.filter((b) => b.id !== id),
    });
  };

  const handleAddSpec = () => {
    const newSpec: ProductSpecification = {
      id: generateId(),
      label: '',
      value: '',
    };
    updateProduct(product.id, {
      specifications: [...product.specifications, newSpec],
    });
  };

  const handleUpdateSpec = (id: string, updates: Partial<ProductSpecification>) => {
    updateProduct(product.id, {
      specifications: product.specifications.map((s) =>
        s.id === id ? { ...s, ...updates } : s
      ),
    });
  };

  const handleRemoveSpec = (id: string) => {
    updateProduct(product.id, {
      specifications: product.specifications.filter((s) => s.id !== id),
    });
  };

  const ToggleSection = ({
    id,
    icon: Icon,
    label,
    count,
    color,
  }: {
    id: string;
    icon: typeof Zap;
    label: string;
    count: number;
    color: string;
  }) => (
    <button
      onClick={() =>
        setExpandedSection(expandedSection === id ? '' : id)
      }
      className="w-full flex items-center gap-3 p-4 glass rounded-xl hover:bg-[rgba(255,255,255,0.06)] transition-colors"
    >
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center"
        style={{ backgroundColor: `${color}20` }}
      >
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <div className="flex-1 text-left">
        <div className="font-medium">{label}</div>
        <div className="text-xs text-[#8888aa]">
          {count} {count === 1 ? 'item' : 'items'}
        </div>
      </div>
      {expandedSection === id ? (
        <ChevronUp className="w-5 h-5 text-[#8888aa]" />
      ) : (
        <ChevronDown className="w-5 h-5 text-[#8888aa]" />
      )}
    </button>
  );

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Product Brief</h2>
        <p className="text-[#8888aa]">
          Define features, benefits, and technical specifications for each product.
          This data drives AI content generation.
        </p>
      </div>

      {/* Product selector */}
      {currentProject!.products.length > 1 && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {currentProject!.products.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProductId(p.id)}
              className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-all ${
                selectedProductId === p.id
                  ? 'bg-[#4263eb]/20 text-[#748ffc] border border-[#4263eb]/30'
                  : 'glass text-[#8888aa] hover:text-white'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      {/* Quick summary */}
      <div className="glass rounded-xl p-4 mb-6 flex items-center gap-6 text-sm">
        <span className="text-[#8888aa]">
          <strong className="text-white">{product.features.length}</strong> features
        </span>
        <span className="text-[#8888aa]">
          <strong className="text-white">{product.benefits.length}</strong> benefits
        </span>
        <span className="text-[#8888aa]">
          <strong className="text-white">{product.specifications.length}</strong> specs
        </span>
        <span className="ml-auto text-[#8888aa]">
          <Sparkles className="w-3.5 h-3.5 inline mr-1 text-[#4263eb]" />
          AI uses this data to generate catalog content
        </span>
      </div>

      <div className="space-y-4">
        {/* Features Section */}
        <ToggleSection
          id="features"
          icon={Zap}
          label="Product Features"
          count={product.features.length}
          color="#4263eb"
        />
        {expandedSection === 'features' && (
          <div className="ml-4 space-y-3 animate-fade-in">
            {product.features.map((feature, idx) => (
              <div key={feature.id} className="glass rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#4263eb]/20 flex items-center justify-center text-xs font-bold text-[#748ffc] shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={feature.name}
                    onChange={(e) =>
                      handleUpdateFeature(feature.id, { name: e.target.value })
                    }
                    placeholder="Feature name (e.g., Inverter Motor)"
                    className="flex-1 px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb] transition-colors"
                  />
                  <select
                    value={feature.priority}
                    onChange={(e) =>
                      handleUpdateFeature(feature.id, {
                        priority: parseInt(e.target.value),
                      })
                    }
                    className="px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb]"
                  >
                    <option value={3}>High Priority</option>
                    <option value={2}>Medium</option>
                    <option value={1}>Low</option>
                  </select>
                  <button
                    onClick={() => handleRemoveFeature(feature.id)}
                    className="p-2 text-[#8888aa] hover:text-red-400 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  value={feature.description}
                  onChange={(e) =>
                    handleUpdateFeature(feature.id, {
                      description: e.target.value,
                    })
                  }
                  placeholder="Feature description (e.g., High-efficiency inverter motor with optimized energy consumption)"
                  rows={2}
                  className="w-full px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb] transition-colors resize-none"
                />
              </div>
            ))}
            <button
              onClick={handleAddFeature}
              className="w-full flex items-center justify-center gap-2 p-3 border border-dashed border-[rgba(255,255,255,0.1)] rounded-xl text-sm text-[#8888aa] hover:text-white hover:border-[rgba(66,99,235,0.3)] transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Feature
            </button>
          </div>
        )}

        {/* Benefits Section */}
        <ToggleSection
          id="benefits"
          icon={Heart}
          label="Product Benefits"
          count={product.benefits.length}
          color="#f06595"
        />
        {expandedSection === 'benefits' && (
          <div className="ml-4 space-y-3 animate-fade-in">
            {product.benefits.map((benefit, idx) => (
              <div key={benefit.id} className="glass rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#f06595]/20 flex items-center justify-center text-xs font-bold text-[#f06595] shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={benefit.name}
                    onChange={(e) =>
                      handleUpdateBenefit(benefit.id, { name: e.target.value })
                    }
                    placeholder="Benefit name (e.g., Lower energy consumption)"
                    className="flex-1 px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb] transition-colors"
                  />
                  <select
                    value={benefit.priority}
                    onChange={(e) =>
                      handleUpdateBenefit(benefit.id, {
                        priority: parseInt(e.target.value),
                      })
                    }
                    className="px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb]"
                  >
                    <option value={3}>High Priority</option>
                    <option value={2}>Medium</option>
                    <option value={1}>Low</option>
                  </select>
                  <button
                    onClick={() => handleRemoveBenefit(benefit.id)}
                    className="p-2 text-[#8888aa] hover:text-red-400 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  value={benefit.explanation}
                  onChange={(e) =>
                    handleUpdateBenefit(benefit.id, {
                      explanation: e.target.value,
                    })
                  }
                  placeholder="Benefit explanation (e.g., Reduces electricity usage while maintaining washing performance)"
                  rows={2}
                  className="w-full px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb] transition-colors resize-none"
                />
                <div>
                  <label className="text-xs text-[#8888aa] mb-1 block">
                    Related Feature (optional)
                  </label>
                  <select
                    value={benefit.relatedFeatureId || ''}
                    onChange={(e) =>
                      handleUpdateBenefit(benefit.id, {
                        relatedFeatureId: e.target.value || undefined,
                      })
                    }
                    className="w-full px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb]"
                  >
                    <option value="">No related feature</option>
                    {product.features.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
            <button
              onClick={handleAddBenefit}
              className="w-full flex items-center justify-center gap-2 p-3 border border-dashed border-[rgba(255,255,255,0.1)] rounded-xl text-sm text-[#8888aa] hover:text-white hover:border-[rgba(66,99,235,0.3)] transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Benefit
            </button>
          </div>
        )}

        {/* Specifications Section */}
        <ToggleSection
          id="specifications"
          icon={BarChart3}
          label="Technical Specifications"
          count={product.specifications.length}
          color="#20c997"
        />
        {expandedSection === 'specifications' && (
          <div className="ml-4 space-y-3 animate-fade-in">
            {product.specifications.map((spec) => (
              <div key={spec.id} className="flex items-center gap-3">
                <input
                  type="text"
                  value={spec.label}
                  onChange={(e) =>
                    handleUpdateSpec(spec.id, { label: e.target.value })
                  }
                  placeholder="Spec name (e.g., Dimensions)"
                  className="w-1/3 px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb] transition-colors"
                />
                <input
                  type="text"
                  value={spec.value}
                  onChange={(e) =>
                    handleUpdateSpec(spec.id, { value: e.target.value })
                  }
                  placeholder="Value (e.g., 85 x 60 x 60 cm)"
                  className="flex-1 px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb] transition-colors"
                />
                <input
                  type="text"
                  value={spec.group || ''}
                  onChange={(e) =>
                    handleUpdateSpec(spec.id, { group: e.target.value })
                  }
                  placeholder="Group (optional)"
                  className="w-1/4 px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb] transition-colors"
                />
                <button
                  onClick={() => handleRemoveSpec(spec.id)}
                  className="p-2 text-[#8888aa] hover:text-red-400 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              onClick={handleAddSpec}
              className="w-full flex items-center justify-center gap-2 p-3 border border-dashed border-[rgba(255,255,255,0.1)] rounded-xl text-sm text-[#8888aa] hover:text-white hover:border-[rgba(66,99,235,0.3)] transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Specification
            </button>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="mt-8 flex justify-between">
        <button
          onClick={() => {}}
          className="flex items-center gap-2 px-4 py-2.5 text-[#8888aa] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Upload
        </button>
        <button
          onClick={onNext}
          className="flex items-center gap-2 px-6 py-3 bg-[#4263eb] rounded-xl text-white font-medium hover:bg-[#3b5bdb] transition-colors"
        >
          Continue to Brand Guidelines
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
