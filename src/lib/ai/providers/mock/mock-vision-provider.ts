// ============================================================
// Mock Vision Provider
// Simulates AI vision analysis of product images
// ============================================================

import type {
  VisionProvider,
  ImageAnalysis,
  ProductIdentification,
  ImageComparison,
} from '../types';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MockVisionProvider implements VisionProvider {
  name = 'mock-vision';
  private ready = false;

  async initialize(): Promise<void> {
    this.ready = true;
  }

  isReady(): boolean {
    return this.ready;
  }

  async analyzeImage(imageUrl: string): Promise<ImageAnalysis> {
    await delay(600 + Math.random() * 800);

    return {
      description: 'Product image detected with clean background, good lighting, and clear product visibility.',
      objects: ['Product', 'Background', 'Labels'],
      colors: ['#ffffff', '#2c3e50', '#3498db'],
      style: 'Studio product photography',
      quality: 'high',
      suggestions: [
        'Image quality is good for catalog use',
        'Consider adding lifestyle context',
        'Product is clearly visible and well-lit',
      ],
    };
  }

  async extractText(imageUrl: string): Promise<string> {
    await delay(400 + Math.random() * 500);
    return 'Product name, model number, and specifications detected in image.';
  }

  async identifyProduct(imageUrl: string): Promise<ProductIdentification> {
    await delay(500 + Math.random() * 700);

    return {
      name: 'Product',
      category: 'Consumer Electronics',
      type: 'Appliance',
      color: '#ffffff',
      features: ['Modern design', 'Digital display', 'Control panel'],
      confidence: 0.85,
    };
  }

  async compareImages(image1: string, image2: string): Promise<ImageComparison> {
    await delay(400 + Math.random() * 600);

    return {
      similarity: 0.72,
      differences: [
        'Different backgrounds',
        'Slightly different angles',
        'Lighting variation',
      ],
      recommendation: 'Images are similar enough for consistent catalog use. Minor adjustments may be needed for background consistency.',
    };
  }
}
