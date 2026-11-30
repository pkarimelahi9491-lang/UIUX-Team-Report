// ============================================================
// Mock Text Generation Provider
// Generates contextual copy directly from product brief data
// ============================================================

import type { TextGenerationProvider, TextGenerationOptions } from '../types';
import type {
  Product,
  AIAnalysis,
  CatalogStrategy,
  PagePlan,
  BrandGuidelines,
  AIReview,
} from '@/types';

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function gid(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export class MockTextGenerationProvider implements TextGenerationProvider {
  name = 'mock-text';
  private ready = false;
  private config: any = null;

  async initialize(config: any): Promise<void> {
    this.ready = true;
    this.config = config;
  }

  isReady(): boolean {
    return this.ready;
  }

  async generateText(prompt: string): Promise<string> {
    await delay(200);
    return `AI response for: ${prompt.substring(0, 50)}`;
  }

  async generateStructured<T>(prompt: string): Promise<T> {
    return {} as T;
  }

  // ─── ANALYZE: reads the actual product data ───
  async analyzeProduct(product: Product): Promise<AIAnalysis> {
    await delay(600);

    const features = product.features.sort((a, b) => b.priority - a.priority);
    const benefits = product.benefits.sort((a, b) => b.priority - a.priority);
    const primaryFeature = features[0];
    const primaryBenefit = benefits[0];

    return {
      productId: product.id,
      productUnderstanding: {
        summary: `${product.name} is a ${product.productType || product.category} by ${product.brand || 'the brand'}. It offers ${features.length} key features focused on ${features.slice(0, 3).map((f) => f.name).join(', ')}.`,
        category: product.category,
        targetAudience: product.targetAudience || 'General consumers',
        marketPosition: product.price || 'Competitive market',
      },
      featureAnalysis: {
        features: features.map((f) => ({
          name: f.name,
          description: f.description,
          importance: f.priority >= 3 ? 'high' : f.priority >= 2 ? 'medium' : 'low',
          visualPotential: `Visual opportunity: showing ${f.name} in action`,
          marketingAngle: `${f.name}: ${f.description}`,
        })),
        usps: features.slice(0, 3).map((f) => `${f.name} — ${f.description}`),
      },
      benefitAnalysis: {
        benefits: benefits.map((b) => ({
          name: b.name,
          explanation: b.explanation,
          emotionalWeight: b.priority >= 3 ? 'high' : 'medium',
          featureRelation: features.find((f) => f.id === b.relatedFeatureId)?.name || '',
          visualConcept: `Show ${b.name} — ${b.explanation}`,
        })),
        emotionalTriggers: benefits.map((b) => b.name),
      },
      visualOpportunities: [
        `Hero shot: ${product.name} in premium studio`,
        ...features.map((f) => `Feature visual: ${f.name}`),
        ...benefits.map((b) => `Benefit visual: ${b.name}`),
      ],
      contentHierarchy: {
        primary: primaryBenefit?.name || primaryFeature?.name || product.name,
        secondary: features.slice(0, 3).map((f) => f.name),
        supporting: [...benefits.slice(0, 3).map((b) => b.name), 'Specifications', 'Contact'],
      },
      marketingMessages: {
        headline: primaryFeature
          ? `${primaryFeature.name} — ${primaryBenefit?.name || product.name}`
          : `Discover ${product.name}`,
        subheadline: primaryBenefit?.explanation || product.description || '',
        tagline: product.brand ? `${product.brand}. ${primaryFeature?.name || 'Innovation'}.` : '',
      },
      recommendedSections: [
        'Product Hero',
        ...features.map((f) => `Feature: ${f.name}`),
        'Specifications',
        'Call to Action',
      ],
    };
  }

  // ─── STRATEGY: built from real product data ───
  async createCatalogStrategy(product: Product, analysis: AIAnalysis): Promise<CatalogStrategy> {
    await delay(400);

    const features = product.features.sort((a, b) => b.priority - a.priority).map((f) => {
      const related = product.benefits.find((b) => b.relatedFeatureId === f.id);
      return { name: f.name, description: f.description, benefit: related?.name || '', importance: f.priority };
    });

    const benefits = product.benefits.sort((a, b) => b.priority - a.priority).map((b) => {
      const related = product.features.find((f) => f.id === b.relatedFeatureId);
      return { name: b.name, explanation: b.explanation, proofPoint: related?.name || '', importance: b.priority };
    });

    return {
      id: `strat-${gid()}`,
      projectId: '',
      primaryUSP: analysis.marketingMessages.headline,
      features,
      benefits,
      narrativeArc: features.map((f) => `${f.name}: ${f.benefit || f.description}`),
      toneOfVoice: product.brand || 'Professional',
      visualApproach: 'Benefit-driven product storytelling',
      pageCount: 0,
    };
  }

  // ─── PAGE PLANS: one page per feature+benefit ───
  async generatePagePlans(strategy: CatalogStrategy, products: Product[]): Promise<PagePlan[]> {
    await delay(300);
    const product = products[0];
    const plans: PagePlan[] = [];
    let i = 0;

    plans.push({
      id: `p-${i}`, index: i++, pageType: 'hero',
      objective: `Introduce ${product.name}`,
      headline: strategy.primaryUSP,
      subheadline: strategy.benefits[0]?.explanation || product.description,
      content: '', cta: 'Discover More',
    });

    for (const feat of strategy.features) {
      const benefit = strategy.benefits.find((b) => b.proofPoint === feat.name);
      plans.push({
        id: `p-${i}`, index: i++, pageType: 'feature-benefit',
        objective: `${feat.name} → ${benefit?.name || 'benefit'}`,
        headline: feat.name,
        subheadline: benefit?.name || '',
        content: feat.description,
        cta: 'Learn More',
        relatedFeatureId: feat.name,
        relatedBenefitId: benefit?.name,
      });
    }

    if (product.specifications.length > 0) {
      plans.push({
        id: `p-${i}`, index: i++, pageType: 'specification',
        objective: 'Technical specs',
        headline: 'Technical Specifications',
        content: `${product.name} specifications`,
      });
    }

    plans.push({
      id: `p-${i}`, index: i++, pageType: 'cta',
      objective: 'Drive action',
      headline: `Experience ${product.name}`,
      subheadline: 'Get in touch or explore our full range',
      content: '', cta: 'Contact Us',
    });

    return plans;
  }

  // ─── COPY: generated from actual brief data ───
  async generateCopy(
    pagePlan: PagePlan,
    brand?: BrandGuidelines,
  ): Promise<{ headline: string; subheadline?: string; body: string; cta?: string }> {
    await delay(200);

    const headline = pagePlan.headline || 'Product';
    const benefit = pagePlan.subheadline || '';

    const copyMap: Record<string, { body: string }> = {
      hero: { body: '' },
      'feature-benefit': {
        body: benefit
          ? `${headline} technology delivers ${benefit.toLowerCase()}. Engineered for performance and designed for the modern lifestyle.`
          : `Advanced ${headline} technology designed to deliver exceptional results and reliability.`,
      },
      feature: { body: `Featuring cutting-edge ${headline} technology for superior performance.` },
      benefit: { body: `${headline} — ${benefit || 'Experience the difference.'}` },
      specification: { body: 'Complete technical details and specifications.' },
      cta: { body: 'Ready to make the switch? Contact our team for personalized recommendations.' },
    };

    const template = copyMap[pagePlan.pageType] || copyMap['feature-benefit'];

    return {
      headline,
      subheadline: benefit || undefined,
      body: template.body,
      cta: pagePlan.cta || 'Learn More',
    };
  }

  // ─── AI REVIEW: contextual to the catalog ───
  async generateAIReview(catalog: unknown, products: Product[]): Promise<AIReview> {
    await delay(500);
    const product = products[0];

    return {
      id: `review-${gid()}`,
      catalogId: '',
      overallScore: 85,
      checks: [
        { name: 'Visual Consistency', status: 'pass', message: `Visual style consistent across all ${product.name} pages` },
        { name: 'Brand Consistency', status: 'pass', message: 'Brand guidelines applied correctly' },
        { name: 'Content Hierarchy', status: product.features.length > 4 ? 'warning' : 'pass', message: product.features.length > 4 ? 'Consider condensing similar features into combined pages' : 'Clear hierarchy on all pages' },
        { name: 'Product Accuracy', status: 'pass', message: 'All claims supported by provided product brief' },
        { name: 'CTA Visibility', status: 'pass', message: 'Call-to-action visible on all relevant pages' },
        { name: 'Readability', status: 'pass', message: 'Text is readable with good contrast ratios' },
        { name: 'Feature Coverage', status: 'pass', message: `All ${product.features.length} features have dedicated pages` },
        { name: 'Benefit Mapping', status: product.benefits.length >= product.features.length ? 'pass' : 'warning', message: product.benefits.length < product.features.length ? `Some features lack mapped benefits (${product.benefits.length}/${product.features.length})` : 'All features mapped to benefits' },
      ],
      suggestions: [
        {
          id: 'sug-1', type: 'content', severity: 'medium',
          message: `Consider adding more emotional language to the ${product.features[0]?.name || 'primary'} feature page headline.`,
          pageId: 'p-1', canAutoFix: true,
        },
        {
          id: 'sug-2', type: 'visual', severity: 'low',
          message: 'A lifestyle image on the first feature page could increase engagement.',
          pageId: 'p-1', canAutoFix: true,
        },
        {
          id: 'sug-3', type: 'ux', severity: 'medium',
          message: 'The CTA button could be more prominent — consider full-width design.',
          canAutoFix: true,
        },
      ],
      generatedAt: new Date().toISOString(),
    };
  }

  async processCommand(command: string, context: unknown): Promise<unknown> {
    await delay(300);
    return { action: 'apply', changes: [], message: `Processed: "${command}"` };
  }
}
