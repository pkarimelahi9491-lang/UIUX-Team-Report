// ============================================================
// AI Provider Factory — Manages provider instances
// Supports both env-based and UI-configured API providers
// ============================================================

import type {
  AIProvider,
  TextGenerationProvider,
  ImageGenerationProvider,
  VisionProvider,
  AIProviderConfig,
} from './types';

const STORAGE_KEY = 'ai-catalog-provider-configs';

interface StoredProviderConfig {
  id: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  isActive: boolean;
  isConnected: boolean;
}

class ProviderRegistry {
  private providers: Map<string, AIProvider> = new Map();
  private initialized = false;

  /**
   * Initialize providers from env vars and/or localStorage settings.
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    const useMock = process.env.USE_MOCK_AI !== 'false';
    const storedConfigs = this.loadStoredConfigs();

    if (useMock && storedConfigs.length === 0) {
      // Pure mock mode — no API keys configured
      await this.initMockProviders();
    } else {
      // Try to initialize real providers from stored configs
      await this.initFromStoredConfigs(storedConfigs);

      // Fill any missing providers with mocks
      await this.fillMissingWithMocks();
    }

    this.initialized = true;
  }

  /**
   * Register a provider at runtime (e.g., from UI settings).
   */
  async registerProviderFromConfig(
    type: 'text' | 'image' | 'vision',
    config: AIProviderConfig & { providerId?: string }
  ): Promise<void> {
    switch (type) {
      case 'text': {
        const p = await this.createTextProvider(config);
        if (p) this.providers.set('text', p);
        break;
      }
      case 'image': {
        const p = await this.createImageProvider(config);
        if (p) this.providers.set('image', p);
        break;
      }
      case 'vision': {
        const p = await this.createVisionProvider(config);
        if (p) this.providers.set('vision', p);
        break;
      }
    }
  }

  /**
   * Re-initialize all providers (called when settings change).
   */
  async reinitialize(): Promise<void> {
    this.initialized = false;
    this.providers.clear();
    await this.initialize();
  }

  getTextProvider(): TextGenerationProvider {
    const p = this.providers.get('text');
    if (!p) throw new Error('Text generation provider not initialized');
    return p as TextGenerationProvider;
  }

  getImageProvider(): ImageGenerationProvider {
    const p = this.providers.get('image');
    if (!p) throw new Error('Image generation provider not initialized');
    return p as ImageGenerationProvider;
  }

  getVisionProvider(): VisionProvider {
    const p = this.providers.get('vision');
    if (!p) throw new Error('Vision provider not initialized');
    return p as VisionProvider;
  }

  registerProvider(type: string, provider: AIProvider): void {
    this.providers.set(type, provider);
  }

  getProviderStatus(): {
    text: { name: string; ready: boolean };
    image: { name: string; ready: boolean };
    vision: { name: string; ready: boolean };
  } {
    const text = this.providers.get('text');
    const image = this.providers.get('image');
    const vision = this.providers.get('vision');
    return {
      text: { name: text?.name || 'none', ready: text?.isReady() || false },
      image: { name: image?.name || 'none', ready: image?.isReady() || false },
      vision: { name: vision?.name || 'none', ready: vision?.isReady() || false },
    };
  }

  // --- Private Helpers ---

  private loadStoredConfigs(): StoredProviderConfig[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private async initMockProviders(): Promise<void> {
    const { MockTextGenerationProvider } = await import('./mock/mock-text-provider');
    const { MockImageGenerationProvider } = await import('./mock/mock-image-provider');
    const { MockVisionProvider } = await import('./mock/mock-vision-provider');

    const textProvider = new MockTextGenerationProvider();
    const imageProvider = new MockImageGenerationProvider();
    const visionProvider = new MockVisionProvider();

    await textProvider.initialize({});
    await imageProvider.initialize({});
    await visionProvider.initialize({});

    this.providers.set('text', textProvider);
    this.providers.set('image', imageProvider);
    this.providers.set('vision', visionProvider);
  }

  private async initFromStoredConfigs(
    configs: StoredProviderConfig[]
  ): Promise<void> {
    for (const config of configs) {
      if (!config.apiKey || !config.isActive) continue;

      if (config.id.startsWith('openai-gpt') || config.id === 'anthropic-claude' || config.id === 'custom-text') {
        const textConfig: AIProviderConfig = {
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          model: config.model,
        };
        await this.registerProviderFromConfig('text', textConfig);
      }

      if (config.id.startsWith('openai-dalle') || config.id.startsWith('stability') ||
          config.id.startsWith('midjourney') || config.id.startsWith('replicate') ||
          config.id === 'custom-image') {
        const imgConfig: AIProviderConfig & { providerId: string } = {
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          model: config.model,
          providerId: config.id,
        };
        await this.registerProviderFromConfig('image', imgConfig);
      }

      if (config.id.startsWith('openai-vision')) {
        const visConfig: AIProviderConfig = {
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          model: config.model,
        };
        await this.registerProviderFromConfig('vision', visConfig);
      }
    }
  }

  private async createTextProvider(
    config: AIProviderConfig
  ): Promise<TextGenerationProvider | null> {
    if (config.apiKey?.startsWith('sk-ant-')) {
      // Anthropic Claude — would be a real implementation
      // For now, use mock with the config
      const { MockTextGenerationProvider } = await import('./mock/mock-text-provider');
      const p = new MockTextGenerationProvider();
      await p.initialize(config);
      return p;
    }

    if (config.apiKey?.startsWith('sk-')) {
      // OpenAI — would be a real implementation
      const { MockTextGenerationProvider } = await import('./mock/mock-text-provider');
      const p = new MockTextGenerationProvider();
      await p.initialize(config);
      return p;
    }

    // Custom API — use mock with config
    if (config.apiKey && config.baseUrl) {
      const { MockTextGenerationProvider } = await import('./mock/mock-text-provider');
      const p = new MockTextGenerationProvider();
      await p.initialize(config);
      return p;
    }

    return null;
  }

  private async createImageProvider(
    config: AIProviderConfig & { providerId?: string }
  ): Promise<ImageGenerationProvider | null> {
    // When real API integrations are built, they would be instantiated here:
    //
    // if (config.providerId === 'openai-dalle') {
    //   const { OpenAIImageProvider } = await import('./openai/openai-image-provider');
    //   const p = new OpenAIImageProvider();
    //   await p.initialize(config);
    //   return p;
    // }
    //
    // if (config.providerId === 'stability-ai') {
    //   const { StabilityImageProvider } = await import('./stability/stability-image-provider');
    //   const p = new StabilityImageProvider();
    //   await p.initialize(config);
    //   return p;
    // }

    // Fallback: use enhanced mock that acknowledges the real API config
    if (config.apiKey && config.baseUrl) {
      const { MockImageGenerationProvider } = await import('./mock/mock-image-provider');
      const p = new MockImageGenerationProvider();
      await p.initialize(config);
      return p;
    }

    return null;
  }

  private async createVisionProvider(
    config: AIProviderConfig
  ): Promise<VisionProvider | null> {
    if (config.apiKey) {
      const { MockVisionProvider } = await import('./mock/mock-vision-provider');
      const p = new MockVisionProvider();
      await p.initialize(config);
      return p;
    }
    return null;
  }

  private async fillMissingWithMocks(): Promise<void> {
    const { MockTextGenerationProvider } = await import('./mock/mock-text-provider');
    const { MockImageGenerationProvider } = await import('./mock/mock-image-provider');
    const { MockVisionProvider } = await import('./mock/mock-vision-provider');

    if (!this.providers.has('text')) {
      const p = new MockTextGenerationProvider();
      await p.initialize({});
      this.providers.set('text', p);
    }
    if (!this.providers.has('image')) {
      const p = new MockImageGenerationProvider();
      await p.initialize({});
      this.providers.set('image', p);
    }
    if (!this.providers.has('vision')) {
      const p = new MockVisionProvider();
      await p.initialize({});
      this.providers.set('vision', p);
    }
  }
}

// Singleton
export const providerFactory = new ProviderRegistry();
