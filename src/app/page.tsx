'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProjectStore } from '@/lib/store/project-store';
import {
  Sparkles,
  Plus,
  ArrowRight,
  Upload,
  FileText,
  Image as ImageIcon,
  Zap,
  Layers,
  Eye,
  Palette,
  Brain,
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { projects, initializeProviders, createProject, aiProvidersReady } =
    useProjectStore();
  const [projectName, setProjectName] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    initializeProviders();
  }, [initializeProviders]);

  const handleCreate = () => {
    if (!projectName.trim()) return;
    const project = createProject(projectName.trim());
    router.push(`/project/${project.id}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-[radial-gradient(ellipse,rgba(66,99,235,0.15),transparent_70%)]" />
          <div className="absolute top-1/3 right-0 w-[400px] h-[400px] bg-[radial-gradient(ellipse,rgba(116,143,252,0.1),transparent_70%)]" />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-16">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4263eb] to-[#748ffc] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-semibold tracking-tight">
              AI Catalog Generator
            </span>
          </div>

          {/* Main headline */}
          <h1 className="text-5xl md:text-7xl font-bold leading-[1.1] mb-6 max-w-4xl">
            Give AI your product data.{' '}
            <span className="text-gradient">
              Get a complete catalog.
            </span>
          </h1>

          <p className="text-xl text-[#8888aa] mb-10 max-w-2xl leading-relaxed">
            Upload product images, specifications, and brand guidelines. AI understands
            your products, creates the strategy, generates visuals, designs pages, and
            builds an interactive web catalog — automatically.
          </p>

          {/* CTA Buttons */}
          <div className="flex items-center gap-4 mb-16">
            {!showCreate ? (
              <button
                onClick={() => setShowCreate(true)}
                className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-[#4263eb] to-[#3b5bdb] rounded-xl text-white font-semibold text-lg hover:shadow-[0_0_30px_rgba(66,99,235,0.4)] transition-all duration-300"
              >
                <Plus className="w-5 h-5" />
                Create AI Catalog
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                  placeholder="Enter catalog name..."
                  autoFocus
                  className="px-6 py-4 bg-[#1a1a2e] border border-[rgba(255,255,255,0.1)] rounded-xl text-white text-lg w-80 focus:outline-none focus:border-[#4263eb] transition-colors"
                />
                <button
                  onClick={handleCreate}
                  disabled={!projectName.trim()}
                  className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-[#4263eb] to-[#3b5bdb] rounded-xl text-white font-semibold text-lg hover:shadow-[0_0_30px_rgba(66,99,235,0.4)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-5 h-5" />
                  Generate
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}

            {!aiProvidersReady && (
              <span className="text-sm text-[#8888aa] ml-4">
                Initializing AI...
              </span>
            )}
          </div>

          {/* How it works */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              {
                icon: Upload,
                label: 'Upload',
                desc: 'Product images & data',
                color: '#4263eb',
              },
              {
                icon: Brain,
                label: 'AI Understands',
                desc: 'Features & benefits',
                color: '#748ffc',
              },
              {
                icon: Palette,
                label: 'AI Generates',
                desc: 'Visuals & copy',
                color: '#9775fa',
              },
              {
                icon: Layers,
                label: 'AI Designs',
                desc: 'Pages & layout',
                color: '#f06595',
              },
              {
                icon: Eye,
                label: 'Publish',
                desc: 'Interactive catalog',
                color: '#20c997',
              },
            ].map((step, i) => (
              <div
                key={i}
                className="glass rounded-xl p-5 text-center card-hover"
              >
                <div
                  className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center"
                  style={{ backgroundColor: `${step.color}20` }}
                >
                  <step.icon
                    className="w-6 h-6"
                    style={{ color: step.color }}
                  />
                </div>
                <div className="font-semibold text-sm mb-1">{step.label}</div>
                <div className="text-xs text-[#8888aa]">{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features section */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold mb-4">
          Not a PDF editor.{' '}
          <span className="text-[#8888aa]">An AI catalog factory.</span>
        </h2>
        <p className="text-[#8888aa] text-lg mb-12 max-w-2xl">
          Traditional catalog tools make you design every page manually. This system does
          the creative work — you provide the product data, AI builds the experience.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Feature → Benefit → Visual',
              desc: 'AI understands the relationship between your product features and customer benefits, then generates visuals that tell the story.',
              icon: Zap,
            },
            {
              title: 'Automatic Page Planning',
              desc: 'AI determines the optimal number and type of pages based on your content richness. No hardcoded templates.',
              icon: Layers,
            },
            {
              title: 'AI Command Bar',
              desc: 'Refine your catalog with natural language. "Make this page more premium" — AI executes directly on the canvas.',
              icon: Sparkles,
            },
          ].map((feature, i) => (
            <div key={i} className="glass rounded-xl p-6 card-hover">
              <feature.icon className="w-8 h-8 text-[#4263eb] mb-4" />
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-[#8888aa] text-sm leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Existing projects */}
      {projects.length > 0 && (
        <div className="max-w-6xl mx-auto px-6 py-16 border-t border-[rgba(255,255,255,0.06)]">
          <h2 className="text-2xl font-bold mb-8">Your Projects</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => router.push(`/project/${project.id}`)}
                className="glass rounded-xl p-6 text-left card-hover"
              >
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-[#4263eb]" />
                  <span className="text-xs text-[#8888aa] uppercase tracking-wider">
                    {project.status}
                  </span>
                </div>
                <h3 className="font-semibold text-lg mb-1">{project.name}</h3>
                <p className="text-sm text-[#8888aa]">
                  {project.products.length} product
                  {project.products.length !== 1 ? 's' : ''} •{' '}
                  {project.catalog?.stats.pageCount || 0} pages
                </p>
                <div className="text-xs text-[#4263eb] mt-3">
                  Open →
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
