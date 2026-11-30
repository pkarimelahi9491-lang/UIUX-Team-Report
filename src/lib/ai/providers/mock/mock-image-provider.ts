// ============================================================
// Mock Image Generation Provider
// Generates contextual product-specific SVG visuals from brief data
// ============================================================

import type {
  ImageGenerationProvider,
  ImageGenerationOptions,
  GeneratedImage,
} from '../types';
import type { BrandGuidelines, VisualStyle } from '@/types';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

function adjustBrightness(hex: string, amount: number): string {
  const c = hexToRgb(hex);
  const r = Math.min(255, Math.max(0, c.r + amount));
  const g = Math.min(255, Math.max(0, c.g + amount));
  const b = Math.min(255, Math.max(0, c.b + amount));
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars) {
      if (line) lines.push(line.trim());
      line = w;
    } else {
      line += ' ' + w;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

/**
 * Generate a rich SVG visual that reflects the ACTUAL product data.
 */
function productVisual(opts: {
  productName: string;
  brand: string;
  headline: string;
  subheadline?: string;
  feature?: string;
  benefit?: string;
  bg: string;
  fg: string;
  accent: string;
  width?: number;
  height?: number;
  type: 'hero' | 'feature' | 'benefit' | 'feature-benefit' | 'spec' | 'cta';
}): string {
  const w = opts.width || 1200;
  const h = opts.height || 800;
  const bg = opts.bg;
  const fg = opts.fg;
  const accent = opts.accent;
  const headlineLines = wrapText(opts.headline, 30);
  const subLines = opts.subheadline ? wrapText(opts.subheadline, 45) : [];

  // Build SVG
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`;

  // Background gradient
  if (opts.type === 'hero' || opts.type === 'cta') {
    const darker = adjustBrightness(bg.replace('#', ''), -30);
    svg += `<defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${bg}"/><stop offset="100%" stop-color="${darker}"/></linearGradient></defs>`;
    svg += `<rect width="${w}" height="${h}" fill="url(#bg)"/>`;
  } else {
    svg += `<rect width="${w}" height="${h}" fill="${bg}"/>`;
  }

  // Decorative elements
  if (opts.type === 'hero') {
    // Subtle grid pattern
    for (let x = 0; x < w; x += 80) {
      svg += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${fg}" stroke-opacity="0.03" stroke-width="1"/>`;
    }
    for (let y = 0; y < h; y += 80) {
      svg += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${fg}" stroke-opacity="0.03" stroke-width="1"/>`;
    }
    // Glow circle
    svg += `<circle cx="${w * 0.5}" cy="${h * 0.45}" r="200" fill="${accent}" fill-opacity="0.08"/>`;
  }

  if (opts.type === 'feature' || opts.type === 'benefit') {
    // Subtle accent shapes
    svg += `<circle cx="${w * 0.85}" cy="${h * 0.2}" r="120" fill="${accent}" fill-opacity="0.05"/>`;
    svg += `<circle cx="${w * 0.15}" cy="${h * 0.8}" r="80" fill="${accent}" fill-opacity="0.04"/>`;
  }

  if (opts.type === 'feature-benefit') {
    // Arrow visual from feature to benefit
    svg += `<rect x="${w * 0.05}" y="${h * 0.52}" width="${w * 0.9}" height="2" fill="${accent}" fill-opacity="0.1" rx="1"/>`;
    svg += `<polygon points="${w * 0.5 - 8},${h * 0.52 - 6} ${w * 0.5 + 8},${h * 0.52} ${w * 0.5 - 8},${h * 0.52 + 6}" fill="${accent}" fill-opacity="0.3"/>`;
  }

  // Brand badge
  svg += `<text x="${w * 0.03}" y="${h * 0.05}" fill="${fg}" font-family="system-ui, sans-serif" font-size="11" font-weight="600" text-transform="uppercase" letter-spacing="3" opacity="0.5">${opts.brand.toUpperCase()}</text>`;

  // Headline
  const headlineStartY = opts.type === 'hero' ? h * 0.35 : h * 0.12;
  headlineLines.forEach((line, i) => {
    const fontSize = opts.type === 'hero' ? 42 : 34;
    svg += `<text x="${opts.type === 'hero' ? w / 2 : w * 0.05}" y="${headlineStartY + i * (fontSize * 1.3)}" fill="${fg}" font-family="system-ui, sans-serif" font-size="${fontSize}" font-weight="bold" text-anchor="${opts.type === 'hero' ? 'middle' : 'start'}">${escapeXml(line)}</text>`;
  });

  // Subheadline / benefit
  if (subLines.length > 0) {
    const subY = headlineStartY + headlineLines.length * (opts.type === 'hero' ? 55 : 45) + 20;
    subLines.forEach((line, i) => {
      svg += `<text x="${opts.type === 'hero' ? w / 2 : w * 0.05}" y="${subY + i * 24}" fill="${fg}" font-family="system-ui, sans-serif" font-size="17" opacity="0.75" text-anchor="${opts.type === 'hero' ? 'middle' : 'start'}">${escapeXml(line)}</text>`;
    });
  }

  // Feature / benefit labels (for feature-benefit type)
  if (opts.type === 'feature-benefit' && opts.feature && opts.benefit) {
    // Feature label (top half)
    svg += `<text x="${w * 0.05}" y="${h * 0.38}" fill="${accent}" font-family="system-ui, sans-serif" font-size="10" font-weight="600" letter-spacing="2" text-transform="uppercase">FEATURE</text>`;

    // Arrow
    svg += `<text x="${w / 2}" y="${h * 0.55}" fill="${accent}" font-family="system-ui, sans-serif" font-size="20" text-anchor="middle" opacity="0.5">↓</text>`;

    // Benefit label (bottom half)
    svg += `<text x="${w * 0.05}" y="${h * 0.62}" fill="${accent}" font-family="system-ui, sans-serif" font-size="10" font-weight="600" letter-spacing="2">BENEFIT</text>`;
  }

  // Spec rows
  if (opts.type === 'spec') {
    svg += `<text x="${w * 0.05}" y="${h * 0.12}" fill="${accent}" font-family="system-ui, sans-serif" font-size="10" font-weight="600" letter-spacing="2">TECHNICAL</text>`;
    svg += `<text x="${w * 0.05}" y="${h * 0.17}" fill="${fg}" font-family="system-ui, sans-serif" font-size="22" font-weight="bold">${escapeXml(opts.headline)}</text>`;
    // Table rows placeholder
    for (let i = 0; i < 6; i++) {
      const y = h * 0.24 + i * 50;
      svg += `<rect x="${w * 0.05}" y="${y}" width="${w * 0.9}" height="36" fill="${fg}" fill-opacity="0.03" rx="6"/>`;
      svg += `<rect x="${w * 0.07}" y="${y + 12}" width="140" height="12" fill="${fg}" fill-opacity="0.08" rx="3"/>`;
      svg += `<rect x="${w * 0.65}" y="${y + 12}" width="100" height="12" fill="${accent}" fill-opacity="0.15" rx="3"/>`;
    }
  }

  // CTA button
  if (opts.type === 'cta') {
    const btnW = 240;
    const btnH = 50;
    svg += `<rect x="${(w - btnW) / 2}" y="${h * 0.7}" width="${btnW}" height="${btnH}" fill="white" rx="10"/>`;
    svg += `<text x="${w / 2}" y="${h * 0.7 + 32}" fill="${bg}" font-family="system-ui, sans-serif" font-size="15" font-weight="bold" text-anchor="middle">Contact Us</text>`;
  }

  // Footer label
  svg += `<text x="${w / 2}" y="${h - 20}" fill="${fg}" font-family="system-ui, sans-serif" font-size="10" text-anchor="middle" opacity="0.2">AI Generated Visual — ${escapeXml(opts.productName)}</text>`;

  svg += '</svg>';
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

const STYLE_COLORS: Record<VisualStyle, { bg: string; fg: string; accent: string }> = {
  'premium-product': { bg: '#1a1a2e', fg: '#e8e8f0', accent: '#748ffc' },
  'lifestyle': { bg: '#f5f5f0', fg: '#2d3748', accent: '#38a169' },
  'commercial-advertising': { bg: '#1a202c', fg: '#f7fafc', accent: '#e53e3e' },
  '3d-product': { bg: '#2d3748', fg: '#edf2f7', accent: '#805ad5' },
  'technical-3d': { bg: '#1a202c', fg: '#e2e8f0', accent: '#3182ce' },
  'isometric': { bg: '#0d1117', fg: '#c9d1d9', accent: '#58a6ff' },
  'minimal-graphic': { bg: '#fafafa', fg: '#1a1a1a', accent: '#000000' },
  'infographic': { bg: '#ffffff', fg: '#2d3748', accent: '#3182ce' },
  'abstract-concept': { bg: '#1a1a2e', fg: '#e8e8f0', accent: '#9775fa' },
  'brand-specific': { bg: '#1a1a2e', fg: '#e8e8f0', accent: '#4263eb' },
};

export class MockImageGenerationProvider implements ImageGenerationProvider {
  name = 'mock-image';
  private ready = false;
  private config: any = null;

  async initialize(config: any): Promise<void> {
    this.ready = true;
    this.config = config;
  }

  isReady(): boolean {
    return this.ready;
  }

  async generateImage(prompt: string, options?: ImageGenerationOptions): Promise<GeneratedImage> {
    await delay(800 + Math.random() * 1200);

    // Parse the prompt to extract product data
    const productName = extractBetween(prompt, 'Brand', 'as the hero') ||
                        extractBetween(prompt, 'product:', '—') ||
                        'Product';
    const brand = extractBetween(prompt, '', '\\s') || productName.split(' ')[0] || 'Brand';

    // Detect type from prompt
    let type: 'hero' | 'feature' | 'benefit' | 'feature-benefit' | 'spec' | 'cta' = 'hero';
    if (prompt.includes('Benefit-based') || prompt.includes('demonstrating')) type = 'feature-benefit';
    else if (prompt.includes('Lifestyle') || prompt.includes('lifestyle')) type = 'feature';
    else if (prompt.includes('Technical') || prompt.includes('specifications')) type = 'spec';
    else if (prompt.includes('Call to action')) type = 'cta';
    else if (prompt.includes('Feature visual')) type = 'feature';

    const style = options?.style || 'premium-product';
    const colors = options?.brandColors?.length
      ? { bg: options.brandColors[0], fg: '#ffffff', accent: options.brandColors[1] || adjustBrightness(options.brandColors[0], 40) }
      : STYLE_COLORS[style] || STYLE_COLORS['premium-product'];

    // Extract headline and sub from prompt
    const headline = extractQuoted(prompt, 'demonstrating') ||
                     extractQuoted(prompt, 'highlighting') ||
                     extractAfter(prompt, 'focus:') ||
                     productName;
    const subheadline = extractQuoted(prompt, 'through');

    const url = productVisual({
      productName,
      brand,
      headline: headline || productName,
      subheadline: subheadline || '',
      feature: type === 'feature-benefit' ? headline : undefined,
      benefit: type === 'feature-benefit' ? subheadline : undefined,
      bg: colors.bg,
      fg: colors.fg,
      accent: colors.accent,
      type,
    });

    return { url, prompt, style, metadata: { type, productName } };
  }

  async generateBenefitVisual(
    feature: string, benefit: string, productImage?: string,
    style?: VisualStyle, brand?: BrandGuidelines,
  ): Promise<GeneratedImage> {
    await delay(1000);
    const s = style || 'premium-product';
    const c = brand
      ? { bg: brand.primaryColor, fg: '#ffffff', accent: brand.secondaryColor }
      : STYLE_COLORS[s];

    const url = productVisual({
      productName: brand?.brandName || 'Product',
      brand: brand?.brandName || 'Product',
      headline: feature,
      subheadline: benefit,
      feature, benefit,
      bg: c.bg, fg: c.fg, accent: c.accent,
      type: 'feature-benefit',
    });

    return { url, prompt: `Benefit visual: ${feature} → ${benefit}`, style: s };
  }

  async generateLifestyleScene(
    productDescription: string, scene: string, style?: VisualStyle,
  ): Promise<GeneratedImage> {
    await delay(1000);
    const s = style || 'lifestyle';
    const c = STYLE_COLORS[s];
    const url = productVisual({
      productName: productDescription, brand: 'Brand',
      headline: productDescription, subheadline: scene,
      bg: c.bg, fg: c.fg, accent: c.accent, type: 'feature',
    });
    return { url, prompt: `Lifestyle: ${productDescription} in ${scene}`, style: s };
  }

  async generateTechnicalVisual(
    feature: string, specs: Record<string, string>, style?: VisualStyle,
  ): Promise<GeneratedImage> {
    await delay(800);
    const s = style || 'technical-3d';
    const c = STYLE_COLORS[s];
    const url = productVisual({
      productName: 'Product', brand: 'Brand',
      headline: feature,
      subheadline: Object.entries(specs).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(' | '),
      bg: c.bg, fg: c.fg, accent: c.accent, type: 'spec',
    });
    return { url, prompt: `Technical: ${feature}`, style: s };
  }

  async changeBackground(imageUrl: string, background: string): Promise<GeneratedImage> {
    return this.generateImage(`Product with new background: ${background}`);
  }

  async changeStyle(imageUrl: string, style: VisualStyle): Promise<GeneratedImage> {
    return this.generateImage(`Restyled product`, { style });
  }
}

// --- Prompt parsers ---
function extractBetween(text: string, start: string, end: string): string {
  const s = start ? text.indexOf(start) : 0;
  const e = end ? text.indexOf(end, s + start.length) : text.length;
  if (s === -1) return '';
  return text.substring(s + start.length, e === -1 ? undefined : e).trim();
}

function extractQuoted(text: string, after: string): string {
  const idx = text.indexOf(after);
  if (idx === -1) return '';
  const rest = text.substring(idx + after.length);
  const match = rest.match(/"([^"]+)"/);
  return match ? match[1] : '';
}

function extractAfter(text: string, marker: string): string {
  const idx = text.indexOf(marker);
  if (idx === -1) return '';
  return text.substring(idx + marker.length, idx + marker.length + 80).trim().split('.')[0];
}
