'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProjectStore } from '@/lib/store/project-store';
import { ProductUpload } from '@/components/upload/ProductUpload';
import { ProductBriefForm } from '@/components/brief/ProductBriefForm';
import { BrandGuidelinesForm } from '@/components/brand/BrandGuidelinesForm';
import { GenerationConfigPanel } from '@/components/ai/GenerationConfigPanel';
import { GenerationProgressPanel } from '@/components/ai/GenerationProgressPanel';
import { CatalogPreview } from '@/components/catalog/CatalogPreview';
import { PageEditor } from '@/components/editor/PageEditor';
import { AIReviewPanel } from '@/components/ai/AIReviewPanel';
import { AICommandBar } from '@/components/ai/AICommandBar';
import {
  Upload,
  FileText,
  Palette,
  Sparkles,
  Eye,
  Edit3,
  ChevronRight,
  ArrowLeft,
  Settings,
} from 'lucide-react';
import { APISettings } from '@/components/settings/APISettings';

type Tab =
  | 'upload'
  | 'brief'
  | 'brand'
  | 'generate'
  | 'preview'
  | 'editor'
  | 'review'
  | 'settings';

const TABS: { id: Tab; label: string; icon: typeof Upload; requires?: (p: any) => boolean; always?: boolean }[] = [
  { id: 'upload', label: 'Upload Assets', icon: Upload },
  { id: 'brief', label: 'Product Brief', icon: FileText },
  { id: 'brand', label: 'Brand Guidelines', icon: Palette },
  {
    id: 'generate',
    label: 'Generate',
    icon: Sparkles,
    requires: (p) => p.products.length > 0,
  },
  {
    id: 'preview',
    label: 'Preview',
    icon: Eye,
    requires: (p) => !!p.catalog,
  },
  {
    id: 'editor',
    label: 'Editor',
    icon: Edit3,
    requires: (p) => !!p.catalog,
  },
  {
    id: 'review',
    label: 'AI Review',
    icon: Sparkles,
    requires: (p) => !!p.catalog,
  },
  {
    id: 'settings',
    label: 'API Settings',
    icon: Settings,
    always: true,
  },
];

export default function ProjectPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const router = useRouter();
  const {
    currentProject,
    setCurrentProject,
    projects,
    initializeProviders,
    aiProvidersReady,
    currentCatalog,
  } = useProjectStore();

  const [activeTab, setActiveTab] = useState<Tab>('upload');

  useEffect(() => {
    initializeProviders();
  }, [initializeProviders]);

  useEffect(() => {
    const project = projects.find((p) => p.id === id);
    if (project) {
      setCurrentProject(project);
    } else if (projects.length > 0) {
      router.push('/');
    }
  }, [id, projects, setCurrentProject, router]);

  if (!currentProject) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-[#4263eb] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#8888aa]">Loading project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="h-14 border-b border-[rgba(255,255,255,0.06)] flex items-center px-4 gap-4 shrink-0">
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-2 text-[#8888aa] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Projects</span>
        </button>

        <div className="h-5 w-px bg-[rgba(255,255,255,0.1)]" />

        <h1 className="font-semibold truncate">{currentProject.name}</h1>

        {currentProject.products.length > 0 && (
          <span className="text-xs text-[#8888aa]">
            {currentProject.products.length} product
            {currentProject.products.length !== 1 ? 's' : ''}
          </span>
        )}

        {currentCatalog && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-[#20c997]/20 text-[#20c997]">
            {currentCatalog.stats.pageCount} pages generated
          </span>
        )}

        <div className="ml-auto flex items-center gap-2">
          {!aiProvidersReady && (
            <span className="text-xs text-[#8888aa]">AI Initializing...</span>
          )}
          {aiProvidersReady && (
            <span className="flex items-center gap-1.5 text-xs text-[#20c997]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#20c997]" />
              AI Ready
            </span>
          )}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar tabs */}
        <nav className="w-56 border-r border-[rgba(255,255,255,0.06)] p-3 shrink-0 overflow-y-auto">
          <div className="space-y-1">
            {TABS.map((tab) => {
              const disabled = !tab.always && tab.requires && !tab.requires(currentProject);
              return (
                <button
                  key={tab.id}
                  onClick={() => !disabled && setActiveTab(tab.id)}
                  disabled={disabled}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                    activeTab === tab.id
                      ? 'bg-[#4263eb]/20 text-[#748ffc]'
                      : disabled
                        ? 'text-[#555] cursor-not-allowed'
                        : 'text-[#8888aa] hover:bg-[rgba(255,255,255,0.04)] hover:text-white'
                  }`}
                >
                  <tab.icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                  {!disabled && activeTab === tab.id && (
                    <ChevronRight className="w-3 h-3 ml-auto shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          <div className="page-enter" key={activeTab}>
            {activeTab === 'upload' && <ProductUpload onNext={() => setActiveTab('brief')} />}
            {activeTab === 'brief' && <ProductBriefForm onNext={() => setActiveTab('brand')} />}
            {activeTab === 'brand' && <BrandGuidelinesForm onNext={() => setActiveTab('generate')} />}
            {activeTab === 'generate' && (
              <div className="p-8 space-y-8">
                <GenerationConfigPanel />
                <GenerationProgressPanel />
              </div>
            )}
            {activeTab === 'preview' && <CatalogPreview />}
            {activeTab === 'editor' && <PageEditor />}
            {activeTab === 'review' && <AIReviewPanel />}
            {activeTab === 'settings' && <APISettings />}
          </div>
        </main>
      </div>

      {/* AI Command Bar (visible in editor mode) */}
      {activeTab === 'editor' && <AICommandBar />}
    </div>
  );
}
