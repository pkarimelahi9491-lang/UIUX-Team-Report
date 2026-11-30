// ============================================================
// Project Store — Global state management with Zustand
// ============================================================

import { create } from 'zustand';
import type {
  Project,
  Product,
  Catalog,
  CatalogPage,
  GenerationProgress,
  GenerationConfig,
  GenerationMode,
  VisualStyle,
  VisualStrategy,
  BrandGuidelines,
  AIReview,
  AICommand,
} from '@/types';
import { catalogPipeline } from '../ai/pipeline/catalog-generator';
import { providerFactory } from '../ai/providers/provider-factory';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

interface ProjectStore {
  // --- State ---
  projects: Project[];
  currentProject: Project | null;
  currentCatalog: Catalog | null;
  currentPage: CatalogPage | null;
  currentPageIndex: number;
  generationProgress: GenerationProgress[];
  isGenerating: boolean;
  generationMode: GenerationMode;
  visualStrategy: VisualStrategy;
  visualStyle: VisualStyle;
  aiReview: AIReview | null;
  aiCommands: AICommand[];
  aiProvidersReady: boolean;

  // --- Actions ---
  initializeProviders: () => Promise<void>;
  createProject: (name: string, description?: string) => Project;
  setCurrentProject: (project: Project | null) => void;
  addProduct: (product: Product) => void;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  removeProduct: (productId: string) => void;
  setBrandGuidelines: (guidelines: BrandGuidelines) => void;
  setGenerationMode: (mode: GenerationMode) => void;
  setVisualStyle: (style: VisualStyle) => void;
  setVisualStrategy: (strategy: VisualStrategy) => void;
  generateCatalog: () => Promise<void>;
  regeneratePage: (pageId: string, options: { content?: boolean; image?: boolean; layout?: boolean; style?: VisualStyle }) => Promise<void>;
  reviewCatalog: () => Promise<void>;
  setCurrentPage: (page: CatalogPage | null) => void;
  setCurrentPageIndex: (index: number) => void;
  updatePage: (pageId: string, updates: Partial<CatalogPage>) => void;
  updatePageElement: (pageId: string, elementId: string, updates: Partial<import('@/types').PageElement>) => void;
  executeAICommand: (command: string) => Promise<void>;
  publishCatalog: () => Promise<void>;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  // --- Initial State ---
  projects: [],
  currentProject: null,
  currentCatalog: null,
  currentPage: null,
  currentPageIndex: 0,
  generationProgress: [],
  isGenerating: false,
  generationMode: 'fast',
  visualStrategy: 'benefit-based',
  visualStyle: 'premium-product',
  aiReview: null,
  aiCommands: [],
  aiProvidersReady: false,

  // --- Actions ---
  initializeProviders: async () => {
    await providerFactory.initialize();
    set({ aiProvidersReady: true });
  },

  createProject: (name: string, description?: string) => {
    const project: Project = {
      id: `project-${generateId()}`,
      name,
      description: description || '',
      products: [],
      generationConfig: {
        mode: 'fast',
        visualStrategy: 'benefit-based',
        visualStyle: 'premium-product',
        autoGenerateImages: true,
        autoGenerateCopy: true,
      },
      status: 'created',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    set((state) => ({
      projects: [...state.projects, project],
      currentProject: project,
    }));

    return project;
  },

  setCurrentProject: (project) => {
    set({ currentProject: project, currentCatalog: project?.catalog || null });
  },

  addProduct: (product) => {
    set((state) => {
      if (!state.currentProject) return state;
      const updated = {
        ...state.currentProject,
        products: [...state.currentProject.products, product],
        status: 'uploading' as const,
        updatedAt: new Date().toISOString(),
      };
      return {
        currentProject: updated,
        projects: state.projects.map((p) => (p.id === updated.id ? updated : p)),
      };
    });
  },

  updateProduct: (productId, updates) => {
    set((state) => {
      if (!state.currentProject) return state;
      const updated = {
        ...state.currentProject,
        products: state.currentProject.products.map((p) =>
          p.id === productId ? { ...p, ...updates } : p
        ),
        updatedAt: new Date().toISOString(),
      };
      return {
        currentProject: updated,
        projects: state.projects.map((p) => (p.id === updated.id ? updated : p)),
      };
    });
  },

  removeProduct: (productId) => {
    set((state) => {
      if (!state.currentProject) return state;
      const updated = {
        ...state.currentProject,
        products: state.currentProject.products.filter((p) => p.id !== productId),
        updatedAt: new Date().toISOString(),
      };
      return {
        currentProject: updated,
        projects: state.projects.map((p) => (p.id === updated.id ? updated : p)),
      };
    });
  },

  setBrandGuidelines: (guidelines) => {
    set((state) => {
      if (!state.currentProject) return state;
      const updated = {
        ...state.currentProject,
        brandGuidelines: guidelines,
        updatedAt: new Date().toISOString(),
      };
      return {
        currentProject: updated,
        projects: state.projects.map((p) => (p.id === updated.id ? updated : p)),
      };
    });
  },

  setGenerationMode: (mode) => set({ generationMode: mode }),

  setVisualStyle: (style) => set({ visualStyle: style }),

  setVisualStrategy: (strategy) => set({ visualStrategy: strategy }),

  generateCatalog: async () => {
    const state = get();
    if (!state.currentProject || state.currentProject.products.length === 0) return;

    set({ isGenerating: true, generationProgress: [] });

    const config: GenerationConfig = {
      mode: state.generationMode,
      visualStrategy: state.visualStrategy,
      visualStyle: state.visualStyle,
      brandGuidelines: state.currentProject.brandGuidelines,
      autoGenerateImages: true,
      autoGenerateCopy: true,
    };

    // Build brief input from products
    const briefInput = {
      products: state.currentProject.products.map((p) => ({
        name: p.name,
        code: p.code,
        category: p.category,
        productType: p.productType,
        brand: p.brand,
        price: p.price,
        targetAudience: p.targetAudience,
        description: p.description,
        images: p.images,
        features: p.features.map((f) => ({ name: f.name, description: f.description, priority: f.priority })),
        benefits: p.benefits.map((b) => ({ name: b.name, explanation: b.explanation, relatedFeatureId: b.relatedFeatureId, priority: b.priority })),
        specifications: p.specifications.map((s) => ({ label: s.label, value: s.value, unit: s.unit, group: s.group })),
        assets: p.assets,
      })),
    };

    try {
      const catalog = await catalogPipeline.generate(
        briefInput,
        config,
        state.currentProject.brandGuidelines,
        (progress) => {
          set((s) => ({
            generationProgress: [
              ...s.generationProgress.filter((p) => p.step !== progress.step),
              progress,
            ],
          }));
        }
      );

      const updatedProject = {
        ...state.currentProject,
        catalog,
        status: 'editing' as const,
        updatedAt: new Date().toISOString(),
      };

      set({
        currentCatalog: catalog,
        currentProject: updatedProject,
        isGenerating: false,
        currentPage: catalog.pages[0] || null,
        currentPageIndex: 0,
        projects: state.projects.map((p) =>
          p.id === updatedProject.id ? updatedProject : p
        ),
      });
    } catch (error) {
      console.error('Catalog generation failed:', error);
      set({ isGenerating: false });
    }
  },

  regeneratePage: async (pageId, options) => {
    const state = get();
    if (!state.currentCatalog) return;

    const updatedPage = await catalogPipeline.regeneratePage(
      pageId,
      options,
      state.currentProject?.brandGuidelines
    );

    if (updatedPage) {
      const updatedCatalog = {
        ...state.currentCatalog,
        pages: state.currentCatalog.pages.map((p) =>
          p.id === pageId ? updatedPage : p
        ),
        updatedAt: new Date().toISOString(),
      };

      set({
        currentCatalog: updatedCatalog,
        currentPage: state.currentPage?.id === pageId ? updatedPage : state.currentPage,
      });
    }
  },

  reviewCatalog: async () => {
    const state = get();
    if (!state.currentCatalog) return;

    const textProvider = providerFactory.getTextProvider();
    const review = await textProvider.generateAIReview(
      state.currentCatalog,
      state.currentProject?.products || []
    );

    review.catalogId = state.currentCatalog.id;
    set({ aiReview: review });
  },

  setCurrentPage: (page) => set({ currentPage: page }),

  setCurrentPageIndex: (index) => {
    const state = get();
    if (state.currentCatalog?.pages[index]) {
      set({
        currentPageIndex: index,
        currentPage: state.currentCatalog.pages[index],
      });
    }
  },

  updatePage: (pageId, updates) => {
    set((state) => {
      if (!state.currentCatalog) return state;
      const updatedCatalog = {
        ...state.currentCatalog,
        pages: state.currentCatalog.pages.map((p) =>
          p.id === pageId ? { ...p, ...updates } : p
        ),
      };
      return {
        currentCatalog: updatedCatalog,
        currentPage: state.currentPage?.id === pageId
          ? { ...state.currentPage, ...updates }
          : state.currentPage,
      };
    });
  },

  updatePageElement: (pageId, elementId, updates) => {
    set((state) => {
      if (!state.currentCatalog) return state;
      const updatedCatalog = {
        ...state.currentCatalog,
        pages: state.currentCatalog.pages.map((p) => {
          if (p.id !== pageId) return p;
          return {
            ...p,
            elements: p.elements.map((el) =>
              el.id === elementId ? { ...el, ...updates } : el
            ),
          };
        }),
      };
      const updatedPage = updatedCatalog.pages.find((p) => p.id === pageId);
      return {
        currentCatalog: updatedCatalog,
        currentPage: state.currentPage?.id === pageId ? updatedPage : state.currentPage,
      };
    });
  },

  executeAICommand: async (command) => {
    const commandId = `cmd-${generateId()}`;
    const newCommand: AICommand = {
      id: commandId,
      input: command,
      pageId: get().currentPage?.id,
      status: 'processing',
    };

    set((state) => ({
      aiCommands: [...state.aiCommands, newCommand],
    }));

    try {
      const textProvider = providerFactory.getTextProvider();
      const result = await textProvider.processCommand(command, {
        currentPage: get().currentPage,
        catalog: get().currentCatalog,
      });

      set((state) => ({
        aiCommands: state.aiCommands.map((c) =>
          c.id === commandId
            ? { ...c, status: 'complete', result: result as AICommand['result'] }
            : c
        ),
      }));
    } catch (error) {
      set((state) => ({
        aiCommands: state.aiCommands.map((c) =>
          c.id === commandId ? { ...c, status: 'error' } : c
        ),
      }));
    }
  },

  publishCatalog: async () => {
    const state = get();
    if (!state.currentCatalog) return;

    const updatedCatalog = {
      ...state.currentCatalog,
      status: 'published' as const,
      publishedUrl: `/catalog/${state.currentCatalog.id}`,
      updatedAt: new Date().toISOString(),
    };

    set({ currentCatalog: updatedCatalog });
  },
}));
