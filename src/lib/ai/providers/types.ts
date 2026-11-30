// ============================================================
// AI Provider Abstraction Layer
// ============================================================

import type {
  Product,
  AIAnalysis,
  CatalogStrategy,
  PagePlan,
  VisualConcept,
  CatalogPage,
  AIReview,
  BrandGuidelines,
  VisualStyle,
  VisualStrategy,
  GenerationConfig,
} from '@/types';

// --- Core Provider Interface ---

export interface AIProvider {
  name: string;
  initialize(config: AIProviderConfig): Promise<void>;
  isReady(): boolean;
}

export interface AIProviderConfig {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

// --- Text Generation Provider ---

export interface TextGenerationProvider extends AIProvider {
  generateText(prompt: string, options?: TextGenerationOptions): Promise<string>;
  generateStructured<T>(prompt: string, schema: string, options?: TextGenerationOptions): Promise<T>;
  analyzeProduct(product: Product): Promise<AIAnalysis>;
  createCatalogStrategy(product: Product, analysis: AIAnalysis): Promise<CatalogStrategy>;
  generatePagePlans(strategy: CatalogStrategy, products: Product[]): Promise<PagePlan[]>;
  generateCopy(pagePlan: PagePlan, brandGuidelines?: BrandGuidelines): Promise<{
    headline: string;
    subheadline?: string;
    body: string;
    cta?: string;
  }>;
  generateAIReview(catalog: unknown, products: Product[]): Promise<AIReview>;
  processCommand(command: string, context: unknown): Promise<unknown>;
}

export interface TextGenerationOptions {
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

// --- Image Generation Provider ---

export interface ImageGenerationProvider extends AIProvider {
  generateImage(prompt: string, options?: ImageGenerationOptions): Promise<GeneratedImage>;
  generateBenefitVisual(
    feature: string,
    benefit: string,
    productImage?: string,
    style?: VisualStyle,
    brandGuidelines?: BrandGuidelines
  ): Promise<GeneratedImage>;
  generateLifestyleScene(
    productDescription: string,
    scene: string,
    style?: VisualStyle
  ): Promise<GeneratedImage>;
  generateTechnicalVisual(
    feature: string,
    specifications: Record<string, string>,
    style?: VisualStyle
  ): Promise<GeneratedImage>;
  changeBackground(imageUrl: string, background: string): Promise<GeneratedImage>;
  changeStyle(imageUrl: string, style: VisualStyle): Promise<GeneratedImage>;
}

export interface ImageGenerationOptions {
  width?: number;
  height?: number;
  style?: VisualStyle;
  quality?: 'standard' | 'high' | 'premium';
  brandColors?: string[];
  preserveProduct?: boolean;
  referenceImageUrl?: string;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  style: VisualStyle;
  metadata?: Record<string, unknown>;
}

// --- Vision Provider ---

export interface VisionProvider extends AIProvider {
  analyzeImage(imageUrl: string): Promise<ImageAnalysis>;
  extractText(imageUrl: string): Promise<string>;
  identifyProduct(imageUrl: string): Promise<ProductIdentification>;
  compareImages(image1: string, image2: string): Promise<ImageComparison>;
}

export interface ImageAnalysis {
  description: string;
  objects: string[];
  colors: string[];
  style: string;
  quality: 'low' | 'medium' | 'high' | 'premium';
  suggestions: string[];
}

export interface ProductIdentification {
  name: string;
  category: string;
  type: string;
  color: string;
  features: string[];
  confidence: number;
}

export interface ImageComparison {
  similarity: number;
  differences: string[];
  recommendation: string;
}
