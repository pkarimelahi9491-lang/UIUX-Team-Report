'use client';

import { useState } from 'react';
import { useProjectStore } from '@/lib/store/project-store';
import type { BrandGuidelines } from '@/types';
import { ArrowRight, ArrowLeft, Palette } from 'lucide-react';

interface Props {
  onNext: () => void;
}

export function BrandGuidelinesForm({ onNext }: Props) {
  const { currentProject, setBrandGuidelines } = useProjectStore();
  const [brand, setBrand] = useState<BrandGuidelines>({
    brandName: currentProject?.brandGuidelines?.brandName || currentProject?.products[0]?.brand || '',
    primaryColor: currentProject?.brandGuidelines?.primaryColor || '#4263eb',
    secondaryColor: currentProject?.brandGuidelines?.secondaryColor || '#364fc7',
    accentColor: currentProject?.brandGuidelines?.accentColor || '#748ffc',
    backgroundColor: currentProject?.brandGuidelines?.backgroundColor || '#ffffff',
    textColor: currentProject?.brandGuidelines?.textColor || '#1a1a2e',
    typography: currentProject?.brandGuidelines?.typography || {
      headingFont: 'Inter, system-ui, sans-serif',
      bodyFont: 'Inter, system-ui, sans-serif',
    },
    visualStyle: currentProject?.brandGuidelines?.visualStyle || 'modern',
    photographyStyle: currentProject?.brandGuidelines?.photographyStyle || 'studio',
    toneOfVoice: currentProject?.brandGuidelines?.toneOfVoice || 'professional',
  });

  const handleSave = () => {
    setBrandGuidelines(brand);
    onNext();
  };

  const updateBrand = (updates: Partial<BrandGuidelines>) => {
    setBrand((prev) => ({ ...prev, ...updates }));
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Brand Guidelines</h2>
        <p className="text-[#8888aa]">
          Define your brand identity. AI will use these rules when generating catalog pages.
        </p>
      </div>

      <div className="space-y-6">
        {/* Brand Name */}
        <div className="glass rounded-xl p-6 space-y-4">
          <h3 className="font-semibold">Brand Identity</h3>
          <div>
            <label className="block text-sm text-[#8888aa] mb-1.5">Brand Name</label>
            <input
              type="text"
              value={brand.brandName}
              onChange={(e) => updateBrand({ brandName: e.target.value })}
              placeholder="e.g., SNOVA"
              className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb] transition-colors"
            />
          </div>
        </div>

        {/* Colors */}
        <div className="glass rounded-xl p-6 space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#4263eb]" />
            Brand Colors
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { key: 'primaryColor', label: 'Primary Color' },
              { key: 'secondaryColor', label: 'Secondary Color' },
              { key: 'accentColor', label: 'Accent Color' },
              { key: 'backgroundColor', label: 'Background Color' },
              { key: 'textColor', label: 'Text Color' },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="block text-sm text-[#8888aa] mb-1.5">{label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={(brand as any)[key] || '#4263eb'}
                    onChange={(e) => updateBrand({ [key]: e.target.value })}
                    className="w-10 h-10 rounded-lg border border-[rgba(255,255,255,0.1)] cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={(brand as any)[key] || ''}
                    onChange={(e) => updateBrand({ [key]: e.target.value })}
                    className="flex-1 px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm font-mono focus:outline-none focus:border-[#4263eb] transition-colors"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Typography */}
        <div className="glass rounded-xl p-6 space-y-4">
          <h3 className="font-semibold">Typography</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-[#8888aa] mb-1.5">Heading Font</label>
              <select
                value={brand.typography.headingFont}
                onChange={(e) =>
                  updateBrand({
                    typography: { ...brand.typography, headingFont: e.target.value },
                  })
                }
                className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb]"
              >
                <option value="Inter, system-ui, sans-serif">Inter</option>
                <option value="'Playfair Display', serif">Playfair Display</option>
                <option value="'Montserrat', sans-serif">Montserrat</option>
                <option value="'Poppins', sans-serif">Poppins</option>
                <option value="'Roboto', sans-serif">Roboto</option>
                <option value="'DM Sans', sans-serif">DM Sans</option>
                <option value="system-ui, sans-serif">System UI</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-[#8888aa] mb-1.5">Body Font</label>
              <select
                value={brand.typography.bodyFont}
                onChange={(e) =>
                  updateBrand({
                    typography: { ...brand.typography, bodyFont: e.target.value },
                  })
                }
                className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb]"
              >
                <option value="Inter, system-ui, sans-serif">Inter</option>
                <option value="'Roboto', sans-serif">Roboto</option>
                <option value="'Open Sans', sans-serif">Open Sans</option>
                <option value="'Lato', sans-serif">Lato</option>
                <option value="'DM Sans', sans-serif">DM Sans</option>
                <option value="system-ui, sans-serif">System UI</option>
              </select>
            </div>
          </div>
        </div>

        {/* Visual Style */}
        <div className="glass rounded-xl p-6 space-y-4">
          <h3 className="font-semibold">Visual & Tone</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-[#8888aa] mb-1.5">Visual Style</label>
              <select
                value={brand.visualStyle}
                onChange={(e) =>
                  updateBrand({ visualStyle: e.target.value as BrandGuidelines['visualStyle'] })
                }
                className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb]"
              >
                <option value="modern">Modern</option>
                <option value="premium">Premium</option>
                <option value="minimal">Minimal</option>
                <option value="bold">Bold</option>
                <option value="playful">Playful</option>
                <option value="technical">Technical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-[#8888aa] mb-1.5">Photography Style</label>
              <select
                value={brand.photographyStyle}
                onChange={(e) =>
                  updateBrand({ photographyStyle: e.target.value as BrandGuidelines['photographyStyle'] })
                }
                className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb]"
              >
                <option value="studio">Studio</option>
                <option value="lifestyle">Lifestyle</option>
                <option value="editorial">Editorial</option>
                <option value="dramatic">Dramatic</option>
                <option value="clean">Clean</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-[#8888aa] mb-1.5">Tone of Voice</label>
              <select
                value={brand.toneOfVoice}
                onChange={(e) =>
                  updateBrand({ toneOfVoice: e.target.value as BrandGuidelines['toneOfVoice'] })
                }
                className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb]"
              >
                <option value="professional">Professional</option>
                <option value="friendly">Friendly</option>
                <option value="luxurious">Luxurious</option>
                <option value="technical">Technical</option>
                <option value="playful">Playful</option>
              </select>
            </div>
          </div>
        </div>

        {/* Color Preview */}
        <div className="glass rounded-xl p-6">
          <h3 className="font-semibold mb-4">Color Preview</h3>
          <div className="flex gap-2 h-20 rounded-xl overflow-hidden">
            <div className="flex-1 flex items-center justify-center text-xs font-medium" style={{ backgroundColor: brand.primaryColor, color: '#fff' }}>Primary</div>
            <div className="flex-1 flex items-center justify-center text-xs font-medium" style={{ backgroundColor: brand.secondaryColor, color: '#fff' }}>Secondary</div>
            {brand.accentColor && (
              <div className="flex-1 flex items-center justify-center text-xs font-medium" style={{ backgroundColor: brand.accentColor, color: '#fff' }}>Accent</div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="mt-8 flex justify-between">
        <button
          onClick={() => {}}
          className="flex items-center gap-2 px-4 py-2.5 text-[#8888aa] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Brief
        </button>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-3 bg-[#4263eb] rounded-xl text-white font-medium hover:bg-[#3b5bdb] transition-colors"
        >
          Continue to Generate
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
