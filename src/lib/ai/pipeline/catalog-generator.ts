// ============================================================
// Catalog Generator Pipeline — DATA-DRIVEN
// Every page is built from the actual product brief
// ============================================================

import { providerFactory } from '../providers/provider-factory';
import { BriefParser, type BriefInput } from './brief-parser';
import type {
  Product,
  Catalog,
  CatalogPage,
  CatalogStrategy,
  PagePlan,
  VisualConcept,
  AIAnalysis,
  GenerationProgress,
  GenerationStep,
  BrandGuidelines,
  GenerationConfig,
  PageType,
  PageElement,
  VisualStyle,
  VisualStrategy,
  ProductFeature,
  ProductBenefit,
} from '@/types';
import { GENERATION_STEPS } from '@/types';

function gid(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

type ProgressCb = (p: GenerationProgress) => void;

export class CatalogGeneratorPipeline {
  private parser = new BriefParser();

  // ─── MAIN ENTRY ───
  async generate(
    briefInput: BriefInput,
    config: GenerationConfig,
    brand?: BrandGuidelines,
    onProgress?: ProgressCb,
  ): Promise<Catalog> {
    // 1. Parse
    const parsed = await this.step('understanding-product', onProgress, () =>
      this.parser.parseFromInput(briefInput),
    );
    const product = parsed.products[0];

    // 2. Analyze
    const analysis = await this.step('extracting-features', onProgress, () =>
      providerFactory.getTextProvider().analyzeProduct(product),
    );

    // 3. Benefits
    await this.step('mapping-benefits', onProgress, async () => {});

    // 4. Strategy — built from real data
    const strategy = await this.step(
      'creating-content-strategy',
      onProgress,
      () => this.buildStrategy(product, analysis),
    );

    // 5. Page plan — one page per feature + benefit + overview + specs + CTA
    const pagePlans = await this.step(
      'planning-pages',
      onProgress,
      () => this.planPages(product, strategy),
    );

    // 6. Visual concepts — built from feature→benefit mapping
    const visuals = await this.step(
      'creating-visual-concepts',
      onProgress,
      () => this.buildVisualConcepts(product, pagePlans, config.visualStrategy),
    );

    // 7. Generate images (mock or real)
    await this.step('generating-images', onProgress, async () => {
      const img = providerFactory.getImageProvider();
      for (const vc of visuals) {
        const r = await img.generateImage(vc.prompt, {
          style: vc.style,
          width: 1200,
          height: 800,
          brandColors: brand ? [brand.primaryColor, brand.secondaryColor] : undefined,
        });
        vc.generatedImageUrl = r.url;
      }
    });

    // 8. Build pages with real copy + real elements
    const pages = await this.step(
      'designing-pages',
      onProgress,
      () => this.composePages(product, pagePlans, visuals, brand),
    );

    // 9. Brand
    await this.step('applying-brand-guidelines', onProgress, async () => {
      if (brand) this.applyBrand(pages, brand);
    });

    // 10. Interactions
    await this.step('building-interactive-experience', onProgress, async () => {
      this.addInteractions(pages);
    });

    // 11. Finalize
    await this.step('finalizing-catalog', onProgress, async () => {});

    return {
      id: `cat-${gid()}`,
      projectId: gid(),
      title: `${product.name} Catalog`,
      description: `AI-generated catalog for ${product.name}`,
      pages,
      brandGuidelines: brand || this.defaultBrand(product),
      products: [product.id],
      stats: {
        pageCount: pages.length,
        visualCount: visuals.filter((v) => v.generatedImageUrl).length,
        interactiveElements: pages.reduce(
          (s, p) => s + p.interactions.length + p.elements.filter((e) => e.interactions?.length).length,
          0,
        ),
        productCount: 1,
        ctaSections: pages.filter((p) => p.pageType === 'cta').length,
      },
      status: 'review',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  async regeneratePage(
    pageId: string,
    opts: { content?: boolean; image?: boolean; layout?: boolean; style?: VisualStyle },
    brand?: BrandGuidelines,
  ): Promise<CatalogPage | null> {
    // Placeholder — real impl would re-generate the specific page
    return null;
  }

  // ─── STRATEGY: built from real product data ───
  private buildStrategy(product: Product, analysis: AIAnalysis): CatalogStrategy {
    const features = product.features
      .sort((a, b) => b.priority - a.priority)
      .map((f) => {
        const related = product.benefits.find((b) => b.relatedFeatureId === f.id);
        return {
          name: f.name,
          description: f.description,
          benefit: related?.name || '',
          importance: f.priority,
        };
      });

    const benefits = product.benefits
      .sort((a, b) => b.priority - a.priority)
      .map((b) => {
        const related = product.features.find((f) => f.id === b.relatedFeatureId);
        return {
          name: b.name,
          explanation: b.explanation,
          proofPoint: related?.name || '',
          importance: b.priority,
        };
      });

    return {
      id: `strat-${gid()}`,
      projectId: '',
      primaryUSP: analysis.marketingMessages.headline,
      features,
      benefits,
      narrativeArc: features.map((f) => f.name),
      toneOfVoice: product.brand || 'Professional',
      visualApproach: 'Benefit-driven product storytelling',
      pageCount: 0,
    };
  }

  // ─── PAGE PLANNER: creates a page for EVERY piece of brief data ───
  private planPages(product: Product, strategy: CatalogStrategy): PagePlan[] {
    const plans: PagePlan[] = [];
    let i = 0;

    // 1. Hero — from product name + primary benefit
    const primaryBenefit = strategy.benefits[0];
    plans.push({
      id: `p-${i}`, index: i++, pageType: 'hero',
      objective: `Introduce ${product.name}`,
      headline: strategy.primaryUSP,
      subheadline: primaryBenefit ? primaryBenefit.explanation : product.description,
      content: '',
      cta: 'Discover More',
    });

    // 2. One page per feature-benefit pair
    for (const feat of strategy.features) {
      const benefit = strategy.benefits.find((b) => b.proofPoint === feat.name);
      plans.push({
        id: `p-${i}`, index: i++, pageType: 'feature-benefit',
        objective: `Explain ${feat.name} → ${benefit?.name || 'benefit'}`,
        headline: feat.name,
        subheadline: benefit?.name || '',
        content: feat.description,
        cta: 'Learn More',
        relatedFeatureId: feat.name,
        relatedBenefitId: benefit?.name,
      });
    }

    // 3. Product overview / specs page (if specs exist)
    if (product.specifications.length > 0) {
      plans.push({
        id: `p-${i}`, index: i++, pageType: 'specification',
        objective: 'Display technical specifications',
        headline: 'Technical Specifications',
        content: `${product.name} — complete specifications`,
      });
    }

    // 4. CTA
    plans.push({
      id: `p-${i}`, index: i++, pageType: 'cta',
      objective: 'Drive user action',
      headline: `Experience ${product.name}`,
      subheadline: 'Get in touch or explore our full range',
      content: '',
      cta: 'Contact Us',
    });

    return plans;
  }

  // ─── VISUAL CONCEPTS: feature→benefit→visual mapping ───
  private buildVisualConcepts(
    product: Product,
    plans: PagePlan[],
    strategy: VisualStrategy,
  ): VisualConcept[] {
    return plans.map((plan) => {
      const prompt = this.visualPrompt(product, plan, strategy);
      return {
        id: `vc-${plan.id}`,
        pagePlanId: plan.id,
        prompt,
        style: 'premium-product' as VisualStyle,
        description: `Visual for ${plan.pageType}: ${plan.headline}`,
        metadata: {
          feature: plan.relatedFeatureId,
          benefit: plan.relatedBenefitId,
          product: product.name,
          environment: plan.pageType === 'hero' ? 'Premium studio' : 'Product in context',
        },
      };
    });
  }

  private visualPrompt(product: Product, plan: PagePlan, strategy: VisualStrategy): string {
    const n = product.name;
    const brand = product.brand || n;
    const feature = plan.headline;
    const benefit = plan.subheadline;

    switch (plan.pageType) {
      case 'hero':
        return `Premium product catalog hero image. ${brand} ${n} as the hero product, clean studio background, dramatic lighting, product prominently displayed, premium appliance advertising style. No text overlay.`;

      case 'feature-benefit':
        if (strategy === 'benefit-based') {
          return `Benefit-based visual: ${n} demonstrating "${benefit}" through ${feature}. Product shown in context of use — e.g. modern home, clean environment. The visual communicates the benefit of ${benefit}, not just the product. Product identity preserved exactly. Premium advertising photography style.`;
        }
        if (strategy === 'lifestyle') {
          return `Lifestyle photography: ${n} in a modern home environment. Feature focus: ${feature}. Natural lighting, aspirational setting, real-world usage context. ${brand} product clearly visible.`;
        }
        if (strategy === 'technical') {
          return `Technical illustration of ${feature} in ${n}. Clean diagram-style visual with the product. Engineering precision, callout details, specifications overlay. ${brand} technical documentation style.`;
        }
        return `Feature visual: ${n} — ${feature}. Clean product photography highlighting this feature. Premium studio lighting, neutral background.`;

      case 'specification':
        return `Technical specifications layout for ${n}. Clean organized presentation, product image with specification data overlay, structured grid design. ${brand} product documentation style.`;

      case 'cta':
        return `Call to action page for ${brand} ${n}. Premium inviting composition, warm lighting, product prominently featured, encouraging engagement. ${brand} brand colors accent.`;

      default:
        return `Catalog page for ${n}: ${plan.objective}. Premium product photography.`;
    }
  }

  // ─── PAGE COMPOSITION: builds real elements from brief data ───
  private composePages(
    product: Product,
    plans: PagePlan[],
    visuals: VisualConcept[],
    brand?: BrandGuidelines,
  ): CatalogPage[] {
    return plans.map((plan, idx) => {
      const vc = visuals.find((v) => v.pagePlanId === plan.id);
      const elements = this.buildElements(product, plan, vc, brand);
      return {
        id: plan.id,
        index: idx,
        pageType: plan.pageType,
        layout: this.layoutFor(plan.pageType),
        elements,
        background: this.bgFor(plan.pageType, brand),
        interactions: [],
        isGenerated: true,
      };
    });
  }

  private buildElements(
    product: Product,
    plan: PagePlan,
    vc: VisualConcept | undefined,
    brand?: BrandGuidelines,
  ): PageElement[] {
    const els: PageElement[] = [];
    let z = 1;
    const primary = brand?.primaryColor || '#4263eb';

    // Background image
    if (vc?.generatedImageUrl) {
      els.push({
        id: `e-${gid()}`, type: 'image', content: vc.generatedImageUrl,
        style: { opacity: plan.pageType === 'hero' ? 1 : 0.9 },
        position: { x: 0, y: 0, width: 100, height: 100, zIndex: z++ },
      });
    }

    // Brand badge
    els.push({
      id: `e-${gid()}`, type: 'badge', content: product.brand || product.name,
      style: { fontSize: 10, fontWeight: '600', color: plan.pageType === 'hero' || plan.pageType === 'cta' ? 'rgba(255,255,255,.6)' : primary, textTransform: 'uppercase', letterSpacing: 2 },
      position: { x: 3, y: 2, width: 30, height: 4, zIndex: z++ },
    });

    // Headline — from brief
    if (plan.headline) {
      const isDark = plan.pageType === 'hero' || plan.pageType === 'cta';
      els.push({
        id: `e-${gid()}`, type: 'text', content: plan.headline,
        style: {
          fontSize: plan.pageType === 'hero' ? 40 : 32,
          fontWeight: 'bold',
          color: isDark ? '#ffffff' : '#1a1a2e',
          textAlign: isDark ? 'center' : 'left',
          lineHeight: 1.2,
          fontFamily: brand?.typography?.headingFont,
        },
        position: isDark ? { x: 10, y: 30, width: 80, height: 15, zIndex: z++ } : { x: 5, y: 5, width: 90, height: 12, zIndex: z++ },
      });
    }

    // Subheadline — from brief (benefit name)
    if (plan.subheadline) {
      const isDark = plan.pageType === 'hero' || plan.pageType === 'cta';
      els.push({
        id: `e-${gid()}`, type: 'text', content: plan.subheadline,
        style: {
          fontSize: plan.pageType === 'hero' ? 18 : 16,
          fontWeight: 'normal',
          color: isDark ? 'rgba(255,255,255,.85)' : '#555',
          textAlign: isDark ? 'center' : 'left',
          lineHeight: 1.6,
          fontFamily: brand?.typography?.bodyFont,
        },
        position: { x: isDark ? 15 : 5, y: isDark ? 48 : 18, width: isDark ? 70 : 90, height: 8, zIndex: z++ },
      });
    }

    // Feature-Benefit card
    if (plan.pageType === 'feature-benefit') {
      const relatedFeature = product.features.find((f) => f.name === plan.relatedFeatureId);
      const relatedBenefit = product.benefits.find((b) => b.name === plan.relatedBenefitId);
      els.push({
        id: `e-${gid()}`, type: 'feature-card',
        content: JSON.stringify({
          feature: plan.headline,
          featureDescription: relatedFeature?.description || plan.content,
          benefit: plan.subheadline || '',
          benefitExplanation: relatedBenefit?.explanation || '',
        }),
        style: { backgroundColor: 'rgba(255,255,255,.95)', borderRadius: 12, padding: '20px' },
        position: { x: 5, y: 55, width: 90, height: 38, zIndex: z++ },
      });
    }

    // Body text — from brief description
    if (plan.content && plan.pageType !== 'hero' && plan.pageType !== 'cta') {
      els.push({
        id: `e-${gid()}`, type: 'text', content: plan.content,
        style: { fontSize: 14, fontWeight: 'normal', color: '#666', textAlign: 'left', lineHeight: 1.8, fontFamily: brand?.typography?.bodyFont },
        position: { x: 5, y: plan.pageType === 'feature-benefit' ? 30 : 28, width: 90, height: 20, zIndex: z++ },
      });
    }

    // Specifications table — from brief specs
    if (plan.pageType === 'specification' && product.specifications.length > 0) {
      els.push({
        id: `e-${gid()}`, type: 'specification',
        content: JSON.stringify(product.specifications),
        style: { backgroundColor: 'rgba(255,255,255,.95)', borderRadius: 12, padding: '20px' },
        position: { x: 5, y: 18, width: 90, height: 72, zIndex: z++ },
      });
    }

    // CTA
    if (plan.cta || plan.pageType === 'cta') {
      els.push({
        id: `e-${gid()}`, type: 'cta', content: plan.cta || 'Contact Us',
        style: {
          fontSize: 15, fontWeight: 'bold', color: '#ffffff',
          backgroundColor: primary, borderRadius: 8, padding: '12px 28px', textAlign: 'center',
          fontFamily: brand?.typography?.headingFont,
        },
        position: { x: 30, y: 78, width: 40, height: 8, zIndex: z++ },
        interactions: [{ type: 'click', action: 'contact' }],
      });
    }

    return els;
  }

  // ─── HELPERS ───
  private layoutFor(t: PageType) {
    const layouts: Record<PageType, { id: string; name: string; columns: number; rows: number; grid: any[] }> = {
      hero: { id: 'l-hero', name: 'Hero', columns: 12, rows: 8, grid: [{ col: 1, row: 1, colSpan: 12, rowSpan: 8 }] },
      'feature-benefit': { id: 'l-fb', name: 'Feature-Benefit', columns: 12, rows: 8, grid: [{ col: 1, row: 1, colSpan: 12, rowSpan: 8 }] },
      specification: { id: 'l-spec', name: 'Specs', columns: 12, rows: 8, grid: [{ col: 1, row: 1, colSpan: 12, rowSpan: 8 }] },
      cta: { id: 'l-cta', name: 'CTA', columns: 12, rows: 8, grid: [{ col: 3, row: 2, colSpan: 8, rowSpan: 5 }] },
      feature: { id: 'l-feat', name: 'Feature', columns: 12, rows: 8, grid: [{ col: 1, row: 1, colSpan: 12, rowSpan: 8 }] },
      benefit: { id: 'l-ben', name: 'Benefit', columns: 12, rows: 8, grid: [{ col: 1, row: 1, colSpan: 12, rowSpan: 8 }] },
      'product-detail': { id: 'l-det', name: 'Detail', columns: 12, rows: 8, grid: [{ col: 1, row: 1, colSpan: 12, rowSpan: 8 }] },
      comparison: { id: 'l-cmp', name: 'Compare', columns: 12, rows: 8, grid: [{ col: 1, row: 1, colSpan: 12, rowSpan: 8 }] },
      lifestyle: { id: 'l-life', name: 'Lifestyle', columns: 12, rows: 8, grid: [{ col: 1, row: 1, colSpan: 12, rowSpan: 8 }] },
      testimonial: { id: 'l-test', name: 'Testimonial', columns: 12, rows: 8, grid: [{ col: 2, row: 2, colSpan: 8, rowSpan: 5 }] },
      gallery: { id: 'l-gal', name: 'Gallery', columns: 12, rows: 8, grid: [{ col: 1, row: 1, colSpan: 12, rowSpan: 8 }] },
      custom: { id: 'l-cust', name: 'Custom', columns: 12, rows: 8, grid: [{ col: 1, row: 1, colSpan: 12, rowSpan: 8 }] },
    };
    return layouts[t] || layouts.hero;
  }

  private bgFor(t: PageType, brand?: BrandGuidelines) {
    const p = brand?.primaryColor || '#4263eb';
    const s = brand?.secondaryColor || '#364fc7';
    const map: Record<PageType, { type: any; value: string }> = {
      hero: { type: 'gradient', value: `linear-gradient(135deg, ${p}, ${s})` },
      'feature-benefit': { type: 'solid', value: '#ffffff' },
      specification: { type: 'solid', value: '#f8f9fa' },
      cta: { type: 'gradient', value: `linear-gradient(135deg, ${p}, ${s})` },
      feature: { type: 'solid', value: '#f8f9fa' },
      benefit: { type: 'solid', value: '#ffffff' },
      'product-detail': { type: 'solid', value: '#f8f9fa' },
      comparison: { type: 'solid', value: '#ffffff' },
      lifestyle: { type: 'solid', value: '#ffffff' },
      testimonial: { type: 'solid', value: '#f8f9fa' },
      gallery: { type: 'solid', value: '#ffffff' },
      custom: { type: 'solid', value: '#ffffff' },
    };
    return map[t] || map.hero;
  }

  private applyBrand(pages: CatalogPage[], brand: BrandGuidelines) {
    for (const page of pages) {
      for (const el of page.elements) {
        if (el.type === 'text' && (el.style.fontSize || 0) >= 30) {
          el.style.fontFamily = brand.typography.headingFont;
          if (page.pageType !== 'hero' && page.pageType !== 'cta') {
            el.style.color = brand.primaryColor;
          }
        }
        if (el.type === 'text') {
          el.style.fontFamily = brand.typography.bodyFont;
        }
        if (el.type === 'cta') {
          el.style.backgroundColor = brand.primaryColor;
          el.style.fontFamily = brand.typography.headingFont;
        }
        if (el.type === 'badge') {
          el.style.fontFamily = brand.typography.headingFont;
          if (page.pageType !== 'hero' && page.pageType !== 'cta') {
            el.style.color = brand.primaryColor;
          }
        }
      }
    }
  }

  private addInteractions(pages: CatalogPage[]) {
    for (let i = 0; i < pages.length; i++) {
      pages[i].interactions.push({ trigger: 'scroll', action: 'fadeInUp' });
      if (i < pages.length - 1) {
        pages[i].interactions.push({ trigger: 'click', action: `navigate:${pages[i + 1].id}` });
      }
    }
  }

  private defaultBrand(product: Product): BrandGuidelines {
    return {
      brandName: product.brand || product.name,
      primaryColor: '#4263eb', secondaryColor: '#364fc7',
      typography: { headingFont: 'Inter, system-ui, sans-serif', bodyFont: 'Inter, system-ui, sans-serif' },
      visualStyle: 'modern', photographyStyle: 'studio', toneOfVoice: 'professional',
    };
  }

  private async step<T>(name: GenerationStep, cb: ProgressCb | undefined, fn: () => T | Promise<T>): Promise<T> {
    const steps = GENERATION_STEPS;
    const idx = steps.indexOf(name);
    if (cb) cb({ step: name, status: 'active', message: this.stepMsg(name), progress: Math.round((idx / steps.length) * 100) });
    const r = await fn();
    if (cb) cb({ step: name, status: 'complete', message: 'Done', progress: Math.round(((idx + 1) / steps.length) * 100) });
    return r;
  }

  private stepMsg(s: GenerationStep): string {
    const m: Record<GenerationStep, string> = {
      'understanding-product': 'Analyzing product data...',
      'extracting-features': 'Extracting features...',
      'mapping-benefits': 'Mapping benefits...',
      'creating-content-strategy': 'Building content strategy from your brief...',
      'planning-pages': 'Planning pages for each feature & benefit...',
      'creating-visual-concepts': 'Creating visual concepts for each page...',
      'generating-images': 'Generating AI visuals...',
      'designing-pages': 'Composing page layouts with your data...',
      'applying-brand-guidelines': 'Applying brand guidelines...',
      'building-interactive-experience': 'Adding interactions...',
      'finalizing-catalog': 'Finalizing catalog...',
    };
    return m[s];
  }
}

export const catalogPipeline = new CatalogGeneratorPipeline();
