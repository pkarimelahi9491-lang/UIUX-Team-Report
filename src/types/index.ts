// ============================================================
// AI CATALOG GENERATOR — Core Type System
// ============================================================

// --- Product & Brief Types ---

export interface Product {
  id: string;
  name: string;
  code: string;
  category: string;
  productType: string;
  brand: string;
  price: string;
  targetAudience: string;
  description: string;
  images: ProductImage[];
  features: ProductFeature[];
  benefits: ProductBenefit[];
  specifications: ProductSpecification[];
  assets: ProductAsset[];
}

export interface ProductImage {
  id: string;
  url: string;
  name: string;
  type: 'hero' | 'product' | 'lifestyle' | 'cutout' | 'render' | 'technical' | 'other';
  isPrimary: boolean;
}

export interface ProductFeature {
  id: string;
  name: string;
  description: string;
  icon?: string;
  priority: number;
}

export interface ProductBenefit {
  id: string;
  name: string;
  explanation: string;
  relatedFeatureId?: string;
  priority: number;
}

export interface ProductSpecification {
  id: string;
  label: string;
  value: string;
  unit?: string;
  group?: string;
}

export interface ProductAsset {
  id: string;
  name: string;
  type: 'pdf' | 'docx' | 'xlsx' | 'csv' | 'brochure' | 'other';
  url: string;
  size: number;
}

// --- Brand Guidelines ---

export interface BrandGuidelines {
  brandName: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string;
  backgroundColor?: string;
  textColor?: string;
  logoUrl?: string;
  logoLightUrl?: string;
  typography: {
    headingFont: string;
    bodyFont: string;
    accentFont?: string;
  };
  visualStyle: 'modern' | 'premium' | 'minimal' | 'bold' | 'playful' | 'technical';
  photographyStyle: 'studio' | 'lifestyle' | 'editorial' | 'dramatic' | 'clean';
  toneOfVoice: 'professional' | 'friendly' | 'luxurious' | 'technical' | 'playful';
}

// --- AI Analysis Types ---

export interface AIAnalysis {
  productId: string;
  productUnderstanding: {
    summary: string;
    category: string;
    targetAudience: string;
    marketPosition: string;
  };
  featureAnalysis: {
    features: AnalyzedFeature[];
    usps: string[];
  };
  benefitAnalysis: {
    benefits: AnalyzedBenefit[];
    emotionalTriggers: string[];
  };
  visualOpportunities: string[];
  contentHierarchy: {
    primary: string;
    secondary: string[];
    supporting: string[];
  };
  marketingMessages: {
    headline: string;
    subheadline: string;
    tagline: string;
  };
  recommendedSections: string[];
}

export interface AnalyzedFeature {
  name: string;
  description: string;
  importance: 'high' | 'medium' | 'low';
  visualPotential: string;
  marketingAngle: string;
}

export interface AnalyzedBenefit {
  name: string;
  explanation: string;
  emotionalWeight: 'high' | 'medium' | 'low';
  featureRelation: string;
  visualConcept: string;
}

// --- Catalog Strategy ---

export interface CatalogStrategy {
  id: string;
  projectId: string;
  primaryUSP: string;
  features: StrategyFeature[];
  benefits: StrategyBenefit[];
  narrativeArc: string[];
  toneOfVoice: string;
  visualApproach: string;
  pageCount: number;
}

export interface StrategyFeature {
  name: string;
  description: string;
  benefit: string;
  importance: number;
}

export interface StrategyBenefit {
  name: string;
  explanation: string;
  proofPoint: string;
  importance: number;
}

// --- Page Planning Types ---

export type PageType =
  | 'hero'
  | 'feature'
  | 'benefit'
  | 'feature-benefit'
  | 'product-detail'
  | 'comparison'
  | 'specification'
  | 'cta'
  | 'lifestyle'
  | 'testimonial'
  | 'gallery'
  | 'custom';

export interface PagePlan {
  id: string;
  index: number;
  pageType: PageType;
  objective: string;
  headline: string;
  subheadline?: string;
  content: string;
  cta?: string;
  relatedFeatureId?: string;
  relatedBenefitId?: string;
  isApproved?: boolean;
}

// --- Visual Concept Types ---

export type VisualStyle =
  | 'premium-product'
  | 'lifestyle'
  | 'commercial-advertising'
  | '3d-product'
  | 'technical-3d'
  | 'isometric'
  | 'minimal-graphic'
  | 'infographic'
  | 'abstract-concept'
  | 'brand-specific';

export type VisualStrategy = 'benefit-based' | 'lifestyle' | 'technical' | 'feature-explanation' | 'mixed';

export interface VisualConcept {
  id: string;
  pagePlanId: string;
  prompt: string;
  style: VisualStyle;
  description: string;
  generatedImageUrl?: string;
  isApproved?: boolean;
  metadata: {
    feature?: string;
    benefit?: string;
    environment?: string;
    lighting?: string;
    mood?: string;
  };
}

// --- Catalog Page Types ---

export interface CatalogPage {
  id: string;
  index: number;
  pageType: PageType;
  layout: PageLayout;
  elements: PageElement[];
  background: PageBackground;
  interactions: PageInteraction[];
  isGenerated: boolean;
  aiReviewScore?: number;
}

export interface PageLayout {
  id: string;
  name: string;
  columns: number;
  rows: number;
  grid: LayoutGridCell[];
}

export interface LayoutGridCell {
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
}

export interface PageElement {
  id: string;
  type: 'text' | 'image' | 'cta' | 'specification' | 'feature-card' | 'benefit-card' | 'comparison-table' | 'spacer' | 'divider' | 'icon' | 'badge';
  content: string;
  style: ElementStyle;
  position: ElementPosition;
  interactions?: ElementInteraction[];
  metadata?: Record<string, unknown>;
}

export interface ElementStyle {
  fontSize?: number;
  fontWeight?: string;
  fontFamily?: string;
  color?: string;
  backgroundColor?: string;
  borderRadius?: number;
  padding?: string;
  margin?: string;
  opacity?: number;
  textAlign?: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
  textTransform?: 'uppercase' | 'lowercase' | 'capitalize' | 'none';
}

export interface ElementPosition {
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
}

export interface ElementInteraction {
  type: 'hover' | 'click' | 'scroll';
  action: string;
}

export interface PageBackground {
  type: 'solid' | 'gradient' | 'image' | 'pattern';
  value: string;
  opacity?: number;
}

export interface PageInteraction {
  trigger: 'scroll' | 'click' | 'hover' | 'auto';
  action: string;
  target?: string;
}

// --- Catalog Types ---

export interface Catalog {
  id: string;
  projectId: string;
  title: string;
  description: string;
  pages: CatalogPage[];
  brandGuidelines: BrandGuidelines;
  products: string[];
  stats: CatalogStats;
  status: 'draft' | 'generating' | 'review' | 'published';
  createdAt: string;
  updatedAt: string;
  publishedUrl?: string;
}

export interface CatalogStats {
  pageCount: number;
  visualCount: number;
  interactiveElements: number;
  productCount: number;
  ctaSections: number;
}

// --- AI Review Types ---

export interface AIReview {
  id: string;
  catalogId: string;
  overallScore: number;
  checks: ReviewCheck[];
  suggestions: ReviewSuggestion[];
  generatedAt: string;
}

export interface ReviewCheck {
  name: string;
  status: 'pass' | 'warning' | 'fail';
  message: string;
  pageIds?: string[];
}

export interface ReviewSuggestion {
  id: string;
  type: 'content' | 'visual' | 'layout' | 'ux' | 'brand';
  severity: 'low' | 'medium' | 'high';
  message: string;
  pageId?: string;
  canAutoFix: boolean;
}

// --- Generation Types ---

export type GenerationMode = 'fast' | 'guided' | 'manual';

export interface GenerationConfig {
  mode: GenerationMode;
  visualStrategy: VisualStrategy;
  visualStyle: VisualStyle;
  brandGuidelines?: BrandGuidelines;
  autoGenerateImages: boolean;
  autoGenerateCopy: boolean;
}

export interface GenerationProgress {
  step: GenerationStep;
  status: 'pending' | 'active' | 'complete' | 'error';
  message: string;
  progress: number; // 0-100
}

export type GenerationStep =
  | 'understanding-product'
  | 'extracting-features'
  | 'mapping-benefits'
  | 'creating-content-strategy'
  | 'planning-pages'
  | 'creating-visual-concepts'
  | 'generating-images'
  | 'designing-pages'
  | 'applying-brand-guidelines'
  | 'building-interactive-experience'
  | 'finalizing-catalog';

export const GENERATION_STEPS: GenerationStep[] = [
  'understanding-product',
  'extracting-features',
  'mapping-benefits',
  'creating-content-strategy',
  'planning-pages',
  'creating-visual-concepts',
  'generating-images',
  'designing-pages',
  'applying-brand-guidelines',
  'building-interactive-experience',
  'finalizing-catalog',
];

export const GENERATION_STEP_LABELS: Record<GenerationStep, string> = {
  'understanding-product': 'Understanding Product',
  'extracting-features': 'Extracting Features',
  'mapping-benefits': 'Mapping Benefits',
  'creating-content-strategy': 'Creating Content Strategy',
  'planning-pages': 'Planning Pages',
  'creating-visual-concepts': 'Creating Visual Concepts',
  'generating-images': 'Generating Images',
  'designing-pages': 'Designing Pages',
  'applying-brand-guidelines': 'Applying Brand Guidelines',
  'building-interactive-experience': 'Building Interactive Experience',
  'finalizing-catalog': 'Finalizing Catalog',
};

// --- Project Types ---

export interface Project {
  id: string;
  name: string;
  description: string;
  products: Product[];
  brandGuidelines?: BrandGuidelines;
  generationConfig: GenerationConfig;
  catalog?: Catalog;
  status: 'created' | 'uploading' | 'briefing' | 'analyzing' | 'planning' | 'generating' | 'editing' | 'published';
  createdAt: string;
  updatedAt: string;
}

// --- AI Command Types ---

export interface AICommand {
  id: string;
  input: string;
  pageId?: string;
  elementId?: string;
  status: 'pending' | 'processing' | 'complete' | 'error';
  result?: AICommandResult;
}

export interface AICommandResult {
  action: string;
  changes: CommandChange[];
  message: string;
}

export interface CommandChange {
  target: 'page' | 'element' | 'image' | 'style' | 'content';
  targetId: string;
  operation: 'add' | 'update' | 'remove' | 'replace';
  data: unknown;
}
