// ============================================================
// Brief Parser — Parses raw product data into structured format
// ============================================================

import type { Product, ProductFeature, ProductBenefit, ProductSpecification, ProductImage, ProductAsset } from '@/types';

function generateId(): string {
  return `id-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export interface ParsedBrief {
  products: Product[];
  rawInput: string;
  parseConfidence: number;
}

export class BriefParser {
  /**
   * Parse a structured brief from user input
   */
  async parseFromInput(input: BriefInput): Promise<ParsedBrief> {
    const products: Product[] = [];

    for (const productInput of input.products) {
      const product: Product = {
        id: generateId(),
        name: productInput.name || 'Untitled Product',
        code: productInput.code || '',
        category: productInput.category || '',
        productType: productInput.productType || '',
        brand: productInput.brand || '',
        price: productInput.price || '',
        targetAudience: productInput.targetAudience || '',
        description: productInput.description || '',
        images: productInput.images || [],
        features: (productInput.features || []).map((f) => ({
          id: generateId(),
          name: f.name,
          description: f.description,
          priority: f.priority || 2,
        })),
        benefits: (productInput.benefits || []).map((b) => ({
          id: generateId(),
          name: b.name,
          explanation: b.explanation,
          relatedFeatureId: b.relatedFeatureId,
          priority: b.priority || 2,
        })),
        specifications: (productInput.specifications || []).map((s) => ({
          id: generateId(),
          label: s.label,
          value: s.value,
          unit: s.unit,
          group: s.group,
        })),
        assets: productInput.assets || [],
      };

      products.push(product);
    }

    return {
      products,
      rawInput: JSON.stringify(input),
      parseConfidence: this.calculateConfidence(products),
    };
  }

  /**
   * Parse from text input (freeform product brief)
   */
  async parseFromText(text: string): Promise<ParsedBrief> {
    // Extract key information from freeform text
    const lines = text.split('\n').filter((l) => l.trim());

    const product: Product = {
      id: generateId(),
      name: this.extractField(text, ['product name', 'name', 'product']) || 'Untitled Product',
      code: this.extractField(text, ['code', 'model', 'sku', 'product code']) || '',
      category: this.extractField(text, ['category', 'type', 'segment']) || '',
      productType: this.extractField(text, ['product type', 'type']) || '',
      brand: this.extractField(text, ['brand', 'company', 'manufacturer']) || '',
      price: this.extractField(text, ['price', 'msrp', 'cost']) || '',
      targetAudience: this.extractField(text, ['audience', 'target', 'customer', 'market']) || '',
      description: text.substring(0, 500),
      images: [],
      features: this.extractFeatures(text),
      benefits: this.extractBenefits(text),
      specifications: this.extractSpecifications(text),
      assets: [],
    };

    return {
      products: [product],
      rawInput: text,
      parseConfidence: this.calculateConfidence([product]),
    };
  }

  /**
   * Parse from file content (CSV, JSON, etc.)
   */
  async parseFromFileContent(content: string, fileType: string): Promise<ParsedBrief> {
    switch (fileType.toLowerCase()) {
      case 'json':
        try {
          const data = JSON.parse(content);
          return this.parseFromInput(data);
        } catch {
          return this.parseFromText(content);
        }

      case 'csv':
        return this.parseFromCSV(content);

      default:
        return this.parseFromText(content);
    }
  }

  private parseFromCSV(csv: string): ParsedBrief {
    const lines = csv.split('\n').filter((l) => l.trim());
    if (lines.length < 2) {
      return { products: [], rawInput: csv, parseConfidence: 0 };
    }

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const products: Product[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map((v) => v.trim());
      const product: Product = {
        id: generateId(),
        name: this.getCSVField(headers, values, ['name', 'product name', 'product']) || 'Product',
        code: this.getCSVField(headers, values, ['code', 'sku', 'model']) || '',
        category: this.getCSVField(headers, values, ['category', 'type']) || '',
        productType: this.getCSVField(headers, values, ['product type']) || '',
        brand: this.getCSVField(headers, values, ['brand', 'company']) || '',
        price: this.getCSVField(headers, values, ['price', 'msrp']) || '',
        targetAudience: this.getCSVField(headers, values, ['audience', 'target']) || '',
        description: this.getCSVField(headers, values, ['description', 'desc']) || '',
        images: [],
        features: [],
        benefits: [],
        specifications: this.extractSpecsFromRow(headers, values),
        assets: [],
      };
      products.push(product);
    }

    return { products, rawInput: csv, parseConfidence: 0.7 };
  }

  private getCSVField(headers: string[], values: string[], possibleNames: string[]): string {
    for (const name of possibleNames) {
      const idx = headers.indexOf(name);
      if (idx !== -1 && values[idx]) return values[idx];
    }
    return '';
  }

  private extractSpecsFromRow(headers: string[], values: string[]): ProductSpecification[] {
    const specLabels = ['dimensions', 'capacity', 'energy', 'power', 'color', 'warranty', 'weight', 'voltage'];
    const specs: ProductSpecification[] = [];

    for (const label of specLabels) {
      const idx = headers.findIndex((h) => h.includes(label));
      if (idx !== -1 && values[idx]) {
        specs.push({
          id: generateId(),
          label: label.charAt(0).toUpperCase() + label.slice(1),
          value: values[idx],
        });
      }
    }

    return specs;
  }

  private extractField(text: string, fieldNames: string[]): string {
    for (const name of fieldNames) {
      const regex = new RegExp(`${name}[\\s]*[:\\-][\\s]*(.+?)(?:\\n|$)`, 'i');
      const match = text.match(regex);
      if (match) return match[1].trim();
    }
    return '';
  }

  private extractFeatures(text: string): Array<{ name: string; description: string; priority: number }> {
    const features: Array<{ name: string; description: string; priority: number }> = [];
    const featureSection = text.match(/features?[\s\S]*?(?=benefits?|$)/i);
    if (featureSection) {
      const lines = featureSection[0].split('\n').filter((l) => l.trim().includes(':') || l.trim().startsWith('-') || l.trim().startsWith('•'));
      lines.forEach((line, idx) => {
        const cleaned = line.replace(/^[\s\-•*]+/, '').trim();
        const [name, ...descParts] = cleaned.split(':');
        if (name) {
          features.push({
            name: name.trim(),
            description: descParts.join(':').trim() || '',
            priority: Math.max(1, 3 - idx),
          });
        }
      });
    }
    return features;
  }

  private extractBenefits(text: string): Array<{ name: string; explanation: string; priority: number }> {
    const benefits: Array<{ name: string; explanation: string; priority: number }> = [];
    const benefitSection = text.match(/benefits?[\s\S]*?(?=specifications?|$)/i);
    if (benefitSection) {
      const lines = benefitSection[0].split('\n').filter((l) => l.trim().includes(':') || l.trim().startsWith('-') || l.trim().startsWith('•'));
      lines.forEach((line, idx) => {
        const cleaned = line.replace(/^[\s\-•*]+/, '').trim();
        const [name, ...descParts] = cleaned.split(':');
        if (name) {
          benefits.push({
            name: name.trim(),
            explanation: descParts.join(':').trim() || '',
            priority: Math.max(1, 3 - idx),
          });
        }
      });
    }
    return benefits;
  }

  private extractSpecifications(text: string): ProductSpecification[] {
    const specs: ProductSpecification[] = [];
    const specPatterns = [
      { label: 'Dimensions', regex: /dimension[s]?[\s]*[:\-][\s]*(.+)/i },
      { label: 'Capacity', regex: /capacity[\s]*[:\-][\s]*(.+)/i },
      { label: 'Energy Rating', regex: /energy[\s]*(?:rating|class|label)?[\s]*[:\-][\s]*(.+)/i },
      { label: 'Power', regex: /power[\s]*[:\-][\s]*(.+)/i },
      { label: 'Color', regex: /colou?r[\s]*[:\-][\s]*(.+)/i },
      { label: 'Warranty', regex: /warranty[\s]*[:\-][\s]*(.+)/i },
      { label: 'Weight', regex: /weight[\s]*[:\-][\s]*(.+)/i },
    ];

    for (const { label, regex } of specPatterns) {
      const match = text.match(regex);
      if (match) {
        specs.push({
          id: generateId(),
          label,
          value: match[1].trim(),
        });
      }
    }

    return specs;
  }

  private calculateConfidence(products: Product[]): number {
    let score = 0;
    let factors = 0;

    for (const product of products) {
      if (product.name && product.name !== 'Untitled Product') score += 2;
      if (product.category) score += 1;
      if (product.brand) score += 1;
      if (product.description) score += 1;
      if (product.features.length > 0) score += 2;
      if (product.benefits.length > 0) score += 2;
      if (product.specifications.length > 0) score += 1;
      if (product.images.length > 0) score += 1;
      factors += 10;
    }

    return factors > 0 ? Math.min(1, score / factors) : 0;
  }
}

// --- Brief Input Types ---

export interface BriefInput {
  products: BriefProductInput[];
}

export interface BriefProductInput {
  name: string;
  code?: string;
  category?: string;
  productType?: string;
  brand?: string;
  price?: string;
  targetAudience?: string;
  description?: string;
  images?: ProductImage[];
  features?: Array<{ name: string; description: string; priority?: number }>;
  benefits?: Array<{ name: string; explanation: string; relatedFeatureId?: string; priority?: number }>;
  specifications?: Array<{ label: string; value: string; unit?: string; group?: string }>;
  assets?: ProductAsset[];
}
