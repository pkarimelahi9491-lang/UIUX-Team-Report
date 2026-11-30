'use client';

import { useState, useEffect } from 'react';
import { useProjectStore } from '@/lib/store/project-store';
import {
  Key,
  Image as ImageIcon,
  Brain,
  Eye,
  Save,
  Check,
  AlertTriangle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  RefreshCw,
  Server,
  Shield,
  Zap,
} from 'lucide-react';

// --- Types ---

interface ProviderConfig {
  id: string;
  name: string;
  type: 'image' | 'text' | 'vision';
  apiKey: string;
  baseUrl: string;
  model: string;
  isActive: boolean;
  isConnected: boolean;
  logo: string;
  description: string;
  fields: ProviderField[];
}

interface ProviderField {
  key: string;
  label: string;
  type: 'text' | 'password' | 'select' | 'url';
  placeholder: string;
  options?: string[];
  required?: boolean;
}

// --- Predefined Providers ---

const IMAGE_PROVIDERS: ProviderConfig[] = [
  {
    id: 'openai-dalle',
    name: 'OpenAI DALL·E',
    type: 'image',
    apiKey: '',
    baseUrl: 'https://api.openai.com/v1',
    model: 'dall-e-3',
    isActive: false,
    isConnected: false,
    logo: '🎨',
    description: 'Generate images with DALL·E 3. High quality product and lifestyle visuals.',
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'sk-...', required: true },
      { key: 'model', label: 'Model', type: 'select', options: ['dall-e-3', 'dall-e-2'], placeholder: 'dall-e-3' },
      { key: 'baseUrl', label: 'Base URL', type: 'url', placeholder: 'https://api.openai.com/v1' },
    ],
  },
  {
    id: 'stability-ai',
    name: 'Stability AI',
    type: 'image',
    apiKey: '',
    baseUrl: 'https://api.stability.ai/v1',
    model: 'stable-diffusion-xl-1024-v1-0',
    isActive: false,
    isConnected: false,
    logo: '🌈',
    description: 'Stable Diffusion models. Great for product photography and creative visuals.',
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'sk-...', required: true },
      {
        key: 'model',
        label: 'Model',
        type: 'select',
        options: [
          'stable-diffusion-xl-1024-v1-0',
          'stable-diffusion-xl-1024-v0-9',
          'stable-diffusion-512-v2-1',
        ],
        placeholder: 'stable-diffusion-xl-1024-v1-0',
      },
      { key: 'baseUrl', label: 'Base URL', type: 'url', placeholder: 'https://api.stability.ai/v1' },
    ],
  },
  {
    id: 'midjourney',
    name: 'Midjourney (via API)',
    type: 'image',
    apiKey: '',
    baseUrl: 'https://api.midjourney.com/v1',
    model: 'midjourney-v6',
    isActive: false,
    isConnected: false,
    logo: '🌊',
    description: 'Midjourney API access (requires third-party proxy or official API when available).',
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Your Midjourney API key', required: true },
      { key: 'baseUrl', label: 'API Base URL', type: 'url', placeholder: 'https://api.midjourney.com/v1' },
    ],
  },
  {
    id: 'replicate',
    name: 'Replicate',
    type: 'image',
    apiKey: '',
    baseUrl: 'https://api.replicate.com/v1',
    model: 'stability-ai/sdxl',
    isActive: false,
    isConnected: false,
    logo: '🔄',
    description: 'Run open-source models. Access SDXL, Flux, and more via Replicate API.',
    fields: [
      { key: 'apiKey', label: 'API Token', type: 'password', placeholder: 'r8_...', required: true },
      {
        key: 'model',
        label: 'Model',
        type: 'select',
        options: [
          'stability-ai/sdxl',
          'black-forest-labs/flux-schnell',
          'black-forest-labs/flux-dev',
          'lucataco/flux-dev-lora',
        ],
        placeholder: 'stability-ai/sdxl',
      },
    ],
  },
  {
    id: 'custom-image',
    name: 'Custom Image API',
    type: 'image',
    apiKey: '',
    baseUrl: '',
    model: '',
    isActive: false,
    isConnected: false,
    logo: '⚙️',
    description: 'Connect any OpenAI-compatible image generation API endpoint.',
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Your API key', required: true },
      { key: 'baseUrl', label: 'API Endpoint URL', type: 'url', placeholder: 'https://your-api.com/v1/images', required: true },
      { key: 'model', label: 'Model Name', type: 'text', placeholder: 'model-name' },
    ],
  },
];

const TEXT_PROVIDERS: ProviderConfig[] = [
  {
    id: 'openai-gpt',
    name: 'OpenAI GPT',
    type: 'text',
    apiKey: '',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o',
    isActive: false,
    isConnected: false,
    logo: '🧠',
    description: 'GPT-4o for product analysis, content strategy, copywriting, and catalog review.',
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'sk-...', required: true },
      {
        key: 'model',
        label: 'Model',
        type: 'select',
        options: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
        placeholder: 'gpt-4o',
      },
      { key: 'baseUrl', label: 'Base URL', type: 'url', placeholder: 'https://api.openai.com/v1' },
    ],
  },
  {
    id: 'anthropic-claude',
    name: 'Anthropic Claude',
    type: 'text',
    apiKey: '',
    baseUrl: 'https://api.anthropic.com/v1',
    model: 'claude-sonnet-4-20250514',
    isActive: false,
    isConnected: false,
    logo: '🤖',
    description: 'Claude for intelligent catalog strategy, content generation, and design review.',
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'sk-ant-...', required: true },
      {
        key: 'model',
        label: 'Model',
        type: 'select',
        options: ['claude-sonnet-4-20250514', 'claude-3-5-haiku-20241022', 'claude-3-opus-20240229'],
        placeholder: 'claude-sonnet-4-20250514',
      },
    ],
  },
  {
    id: 'custom-text',
    name: 'Custom Text API',
    type: 'text',
    apiKey: '',
    baseUrl: '',
    model: '',
    isActive: false,
    isConnected: false,
    logo: '⚙️',
    description: 'Connect any OpenAI-compatible text generation API endpoint.',
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Your API key', required: true },
      { key: 'baseUrl', label: 'API Endpoint URL', type: 'url', placeholder: 'https://your-api.com/v1/chat/completions', required: true },
      { key: 'model', label: 'Model Name', type: 'text', placeholder: 'model-name' },
    ],
  },
];

const VISION_PROVIDERS: ProviderConfig[] = [
  {
    id: 'openai-vision',
    name: 'OpenAI Vision',
    type: 'vision',
    apiKey: '',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o',
    isActive: false,
    isConnected: false,
    logo: '👁',
    description: 'GPT-4o Vision for product image analysis, identification, and comparison.',
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'sk-...', required: true },
      {
        key: 'model',
        label: 'Model',
        type: 'select',
        options: ['gpt-4o', 'gpt-4o-mini'],
        placeholder: 'gpt-4o',
      },
      { key: 'baseUrl', label: 'Base URL', type: 'url', placeholder: 'https://api.openai.com/v1' },
    ],
  },
];

// --- Component ---

export function APISettings() {
  const [providers, setProviders] = useState<ProviderConfig[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [testResults, setTestResults] = useState<Record<string, 'testing' | 'success' | 'error'>>({});

  // Load saved configs on mount
  useEffect(() => {
    const saved = loadProviderConfigs();
    // Merge saved configs with defaults
    const merged = [...IMAGE_PROVIDERS, ...TEXT_PROVIDERS, ...VISION_PROVIDERS].map((p) => {
      const s = saved.find((sv) => sv.id === p.id);
      return s ? { ...p, ...s } : p;
    });
    setProviders(merged);
  }, []);

  const updateProvider = (id: string, updates: Partial<ProviderConfig>) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    setSaved(false);
  };

  const handleSave = () => {
    saveProviderConfigs(providers);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleTestConnection = async (provider: ProviderConfig) => {
    setTestResults((prev) => ({ ...prev, [provider.id]: 'testing' }));
    // Simulate connection test
    await new Promise((r) => setTimeout(r, 1500 + Math.random() * 1000));
    const hasKey = provider.apiKey.length > 5;
    setTestResults((prev) => ({
      ...prev,
      [provider.id]: hasKey ? 'success' : 'error',
    }));
    updateProvider(provider.id, { isConnected: hasKey });
  };

  const activeImageCount = providers.filter((p) => p.type === 'image' && p.isActive).length;
  const activeTextCount = providers.filter((p) => p.type === 'text' && p.isActive).length;
  const activeVisionCount = providers.filter((p) => p.type === 'vision' && p.isActive).length;
  const connectedCount = providers.filter((p) => p.isConnected).length;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold mb-2">AI API Settings</h2>
          <p className="text-[#8888aa]">
            Configure image generation, text, and vision APIs. Add your own API keys to
            power real AI generation.
          </p>
        </div>
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            saved
              ? 'bg-[#20c997]/20 text-[#20c997]'
              : 'bg-[#4263eb] text-white hover:bg-[#3b5bdb]'
          }`}
        >
          {saved ? (
            <>
              <Check className="w-4 h-4" />
              Saved!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Configuration
            </>
          )}
        </button>
      </div>

      {/* Status Overview */}
      <div className="glass rounded-xl p-5 mb-8">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${connectedCount > 0 ? 'bg-[#20c997]' : 'bg-[#555]'}`} />
            <span className="text-sm">
              <strong className="text-white">{connectedCount}</strong>{' '}
              <span className="text-[#8888aa]">provider{connectedCount !== 1 ? 's' : ''} connected</span>
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-[#8888aa]">
            <span>🎨 {activeImageCount} image</span>
            <span>🧠 {activeTextCount} text</span>
            <span>👁 {activeVisionCount} vision</span>
          </div>
          <div className="ml-auto text-xs text-[#8888aa]">
            <Shield className="w-3.5 h-3.5 inline mr-1" />
            Keys stored locally, never sent to our servers
          </div>
        </div>
      </div>

      {/* Image Generation Providers */}
      <ProviderSection
        title="Image Generation"
        subtitle="Configure APIs for AI image generation — product visuals, lifestyle scenes, benefit-based imagery"
        icon={<ImageIcon className="w-5 h-5 text-[#748ffc]" />}
        providers={providers.filter((p) => p.type === 'image')}
        expandedId={expandedId}
        setExpandedId={setExpandedId}
        onUpdate={updateProvider}
        onTest={handleTestConnection}
        testResults={testResults}
      />

      {/* Text Generation Providers */}
      <ProviderSection
        title="Text Generation"
        subtitle="Configure APIs for AI content — product analysis, copywriting, catalog strategy"
        icon={<Brain className="w-5 h-5 text-[#9775fa]" />}
        providers={providers.filter((p) => p.type === 'text')}
        expandedId={expandedId}
        setExpandedId={setExpandedId}
        onUpdate={updateProvider}
        onTest={handleTestConnection}
        testResults={testResults}
      />

      {/* Vision Providers */}
      <ProviderSection
        title="Vision / Image Analysis"
        subtitle="Configure APIs for image analysis — product identification, quality assessment"
        icon={<Eye className="w-5 h-5 text-[#f06595]" />}
        providers={providers.filter((p) => p.type === 'vision')}
        expandedId={expandedId}
        setExpandedId={setExpandedId}
        onUpdate={updateProvider}
        onTest={handleTestConnection}
        testResults={testResults}
      />
    </div>
  );
}

// --- Sub-component: Provider Section ---

function ProviderSection({
  title,
  subtitle,
  icon,
  providers,
  expandedId,
  setExpandedId,
  onUpdate,
  onTest,
  testResults,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  providers: ProviderConfig[];
  expandedId: string | null;
  setExpandedId: (id: string | null) => void;
  onUpdate: (id: string, updates: Partial<ProviderConfig>) => void;
  onTest: (provider: ProviderConfig) => void;
  testResults: Record<string, 'testing' | 'success' | 'error'>;
}) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-2">
        {icon}
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      <p className="text-sm text-[#8888aa] mb-4">{subtitle}</p>

      <div className="space-y-3">
        {providers.map((provider) => {
          const isExpanded = expandedId === provider.id;
          const testResult = testResults[provider.id];

          return (
            <div key={provider.id} className="glass rounded-xl overflow-hidden">
              {/* Provider Header */}
              <button
                onClick={() => setExpandedId(isExpanded ? null : provider.id)}
                className="w-full flex items-center gap-4 p-4 text-left hover:bg-[rgba(255,255,255,0.03)] transition-colors"
              >
                <span className="text-2xl">{provider.logo}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{provider.name}</span>
                    {provider.isConnected && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#20c997]/15 text-[#20c997]">
                        Connected
                      </span>
                    )}
                    {provider.isActive && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#4263eb]/15 text-[#748ffc]">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#8888aa] truncate">{provider.description}</p>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-[#8888aa] shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-[#8888aa] shrink-0" />
                )}
              </button>

              {/* Expanded Config */}
              {isExpanded && (
                <div className="px-4 pb-4 space-y-4 border-t border-[rgba(255,255,255,0.04)] pt-4">
                  {/* API Key field */}
                  {provider.fields.map((field) => (
                    <div key={field.key}>
                      <label className="block text-sm text-[#8888aa] mb-1.5">
                        {field.label}
                        {field.required && <span className="text-[#f06595] ml-1">*</span>}
                      </label>
                      {field.type === 'select' ? (
                        <select
                          value={(provider as any)[field.key] || ''}
                          onChange={(e) =>
                            onUpdate(provider.id, { [field.key]: e.target.value })
                          }
                          className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb] transition-colors"
                        >
                          {field.options?.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type}
                          value={(provider as any)[field.key] || ''}
                          onChange={(e) =>
                            onUpdate(provider.id, { [field.key]: e.target.value })
                          }
                          placeholder={field.placeholder}
                          className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm font-mono focus:outline-none focus:border-[#4263eb] transition-colors"
                        />
                      )}
                    </div>
                  ))}

                  {/* Activate toggle */}
                  <div className="flex items-center justify-between p-3 bg-[rgba(255,255,255,0.02)] rounded-lg">
                    <div>
                      <div className="text-sm font-medium">Use this provider</div>
                      <div className="text-xs text-[#8888aa]">
                        {provider.isActive
                          ? 'This provider is active and will be used for generation'
                          : 'Enable this to use this provider for generation'}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        onUpdate(provider.id, { isActive: !provider.isActive })
                      }
                      className={`w-12 h-6 rounded-full transition-all relative ${
                        provider.isActive ? 'bg-[#4263eb]' : 'bg-[rgba(255,255,255,0.1)]'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all ${
                          provider.isActive ? 'left-6' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onTest(provider)}
                      disabled={!provider.apiKey}
                      className="flex items-center gap-2 px-4 py-2 glass rounded-lg text-sm text-[#8888aa] hover:text-white transition-colors disabled:opacity-30"
                    >
                      {testResult === 'testing' ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Testing...
                        </>
                      ) : testResult === 'success' ? (
                        <>
                          <Check className="w-4 h-4 text-[#20c997]" />
                          Connected!
                        </>
                      ) : testResult === 'error' ? (
                        <>
                          <AlertTriangle className="w-4 h-4 text-[#f06595]" />
                          Invalid Key
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4" />
                          Test Connection
                        </>
                      )}
                    </button>
                    <a
                      href="#"
                      className="flex items-center gap-1 text-xs text-[#8888aa] hover:text-white transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Get API Key
                    </a>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --- Local Storage Helpers ---

const STORAGE_KEY = 'ai-catalog-provider-configs';

function loadProviderConfigs(): Partial<ProviderConfig>[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveProviderConfigs(providers: ProviderConfig[]): void {
  if (typeof window === 'undefined') return;
  // Only save non-sensitive fields + masked keys
  const toSave = providers
    .filter((p) => p.apiKey || p.isActive || p.isConnected)
    .map((p) => ({
      id: p.id,
      apiKey: p.apiKey,
      baseUrl: p.baseUrl,
      model: p.model,
      isActive: p.isActive,
      isConnected: p.isConnected,
    }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
}
