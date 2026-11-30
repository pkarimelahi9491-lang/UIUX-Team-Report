'use client';

import { useState } from 'react';
import { useProjectStore } from '@/lib/store/project-store';
import type { CatalogPage, PageElement } from '@/types';
import {
  ChevronLeft,
  ChevronRight,
  Type,
  ImageIcon,
  MousePointer2,
  Settings,
  Plus,
  Trash2,
  RefreshCw,
  Layout,
  Sparkles,
  Palette,
} from 'lucide-react';

export function PageEditor() {
  const {
    currentCatalog,
    currentPage,
    currentPageIndex,
    setCurrentPageIndex,
    updatePageElement,
    regeneratePage,
  } = useProjectStore();

  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [showProperties, setShowProperties] = useState(true);

  if (!currentCatalog || !currentPage) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <p className="text-[#8888aa]">No catalog to edit.</p>
      </div>
    );
  }

  const pages = currentCatalog.pages;
  const selectedElement = currentPage.elements.find(
    (el) => el.id === selectedElementId
  );

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      {/* Left toolbar */}
      <div className="w-12 border-r border-[rgba(255,255,255,0.06)] flex flex-col items-center py-3 gap-2 shrink-0">
        {[
          { icon: MousePointer2, label: 'Select', id: 'select' },
          { icon: Type, label: 'Text', id: 'text' },
          { icon: ImageIcon, label: 'Image', id: 'image' },
          { icon: Layout, label: 'Layout', id: 'layout' },
          { icon: Palette, label: 'Style', id: 'style' },
          { icon: Sparkles, label: 'AI', id: 'ai' },
        ].map((tool) => (
          <button
            key={tool.id}
            title={tool.label}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#8888aa] hover:bg-[rgba(255,255,255,0.06)] hover:text-white transition-colors"
          >
            <tool.icon className="w-4 h-4" />
          </button>
        ))}
        <div className="flex-1" />
        <button
          onClick={() => setShowProperties(!showProperties)}
          title="Properties"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#8888aa] hover:bg-[rgba(255,255,255,0.06)] hover:text-white transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Canvas area */}
      <div className="flex-1 overflow-auto p-8 bg-[#0a0a1a]">
        {/* Page navigation */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <button
            onClick={() => {
              setCurrentPageIndex(Math.max(0, currentPageIndex - 1));
              setSelectedElementId(null);
            }}
            disabled={currentPageIndex === 0}
            className="p-2 rounded-lg disabled:opacity-30 hover:bg-[rgba(255,255,255,0.06)] transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm text-[#8888aa] min-w-[100px] text-center">
            Page {currentPageIndex + 1} / {pages.length} —{' '}
            <span className="text-white capitalize">
              {currentPage.pageType.replace('-', ' ')}
            </span>
          </span>
          <button
            onClick={() => {
              setCurrentPageIndex(Math.min(pages.length - 1, currentPageIndex + 1));
              setSelectedElementId(null);
            }}
            disabled={currentPageIndex === pages.length - 1}
            className="p-2 rounded-lg disabled:opacity-30 hover:bg-[rgba(255,255,255,0.06)] transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Canvas */}
        <div className="max-w-4xl mx-auto">
          <div
            className="editor-canvas"
            style={{ background: currentPage.background.value }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedElementId(null);
              }
            }}
          >
            {currentPage.elements
              .sort((a, b) => a.position.zIndex - b.position.zIndex)
              .map((element) => (
                <EditorElement
                  key={element.id}
                  element={element}
                  isSelected={selectedElementId === element.id}
                  onSelect={() => setSelectedElementId(element.id)}
                />
              ))}
          </div>
        </div>

        {/* Page action bar */}
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={() => regeneratePage(currentPage.id, { image: true })}
            className="flex items-center gap-2 px-4 py-2 glass rounded-lg text-sm text-[#8888aa] hover:text-white transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Regenerate Image
          </button>
          <button
            onClick={() => regeneratePage(currentPage.id, { content: true })}
            className="flex items-center gap-2 px-4 py-2 glass rounded-lg text-sm text-[#8888aa] hover:text-white transition-colors"
          >
            <Type className="w-4 h-4" />
            Regenerate Copy
          </button>
          <button
            onClick={() => regeneratePage(currentPage.id, { layout: true })}
            className="flex items-center gap-2 px-4 py-2 glass rounded-lg text-sm text-[#8888aa] hover:text-white transition-colors"
          >
            <Layout className="w-4 h-4" />
            Change Layout
          </button>
          <button className="flex items-center gap-2 px-4 py-2 glass rounded-lg text-sm text-[#8888aa] hover:text-white transition-colors">
            <Plus className="w-4 h-4" />
            Add Element
          </button>
        </div>
      </div>

      {/* Properties panel */}
      {showProperties && (
        <div className="w-72 border-l border-[rgba(255,255,255,0.06)] overflow-y-auto shrink-0">
          <div className="p-4">
            <h3 className="text-sm font-semibold text-[#8888aa] uppercase tracking-wider mb-4">
              {selectedElement ? 'Element Properties' : 'Page Properties'}
            </h3>

            {selectedElement ? (
              <ElementProperties
                element={selectedElement}
                pageId={currentPage.id}
                onUpdate={(updates) =>
                  updatePageElement(currentPage.id, selectedElement.id, updates)
                }
              />
            ) : (
              <PageProperties page={currentPage} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function EditorElement({
  element,
  isSelected,
  onSelect,
}: {
  element: PageElement;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      className={`editor-element ${isSelected ? 'selected' : ''}`}
      style={{
        left: `${element.position.x}%`,
        top: `${element.position.y}%`,
        width: `${element.position.width}%`,
        height: `${element.position.height}%`,
        zIndex: element.position.zIndex,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {element.type === 'image' && (
        <img
          src={element.content}
          alt=""
          className="w-full h-full object-cover"
          style={{ opacity: element.style.opacity }}
        />
      )}
      {element.type === 'text' && (
        <div
          className="w-full h-full"
          style={{
            fontSize: element.style.fontSize,
            fontWeight: element.style.fontWeight,
            color: element.style.color,
            textAlign: element.style.textAlign,
            lineHeight: element.style.lineHeight,
            fontFamily: element.style.fontFamily,
          }}
        >
          {element.content}
        </div>
      )}
      {element.type === 'cta' && (
        <button
          className="w-full h-full flex items-center justify-center"
          style={{
            backgroundColor: element.style.backgroundColor,
            color: element.style.color,
            fontSize: element.style.fontSize,
            fontWeight: element.style.fontWeight,
            borderRadius: element.style.borderRadius,
          }}
        >
          {element.content}
        </button>
      )}
      {element.type === 'badge' && (
        <div
          style={{
            fontSize: element.style.fontSize,
            fontWeight: element.style.fontWeight,
            color: element.style.color,
            textTransform: element.style.textTransform,
            letterSpacing: element.style.letterSpacing,
          }}
        >
          {element.content}
        </div>
      )}
      {element.type === 'feature-card' && (
        <div
          className="w-full h-full p-4 rounded-xl"
          style={{
            backgroundColor: element.style.backgroundColor,
            borderRadius: element.style.borderRadius,
          }}
        >
          {(() => {
            try {
              const data = JSON.parse(element.content);
              return (
                <>
                  <div className="text-xs text-[#4263eb] uppercase tracking-wider font-semibold mb-1">
                    Feature
                  </div>
                  <div className="font-bold text-[#1a1a2e]">{data.feature}</div>
                  {data.benefit && (
                    <div className="text-sm text-[#20c997] mt-1">→ {data.benefit}</div>
                  )}
                </>
              );
            } catch {
              return null;
            }
          })()}
        </div>
      )}
      {element.type === 'specification' && (
        <div
          className="w-full h-full p-4 rounded-xl overflow-auto"
          style={{ backgroundColor: element.style.backgroundColor }}
        >
          {(() => {
            try {
              const specs = JSON.parse(element.content);
              return specs.map((spec: any, idx: number) => (
                <div key={idx} className="flex justify-between py-2 border-b border-[rgba(0,0,0,0.06)] last:border-0">
                  <span className="text-xs text-[#666]">{spec.label}</span>
                  <span className="text-xs font-medium text-[#1a1a2e]">{spec.value}</span>
                </div>
              ));
            } catch {
              return null;
            }
          })()}
        </div>
      )}
    </div>
  );
}

function ElementProperties({
  element,
  pageId,
  onUpdate,
}: {
  element: PageElement;
  pageId: string;
  onUpdate: (updates: Partial<PageElement>) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="text-xs text-[#4263eb] uppercase tracking-wider">
        {element.type}
      </div>

      {/* Content editing */}
      {(element.type === 'text' || element.type === 'cta' || element.type === 'badge') && (
        <div>
          <label className="block text-xs text-[#8888aa] mb-1">Content</label>
          <textarea
            value={element.content}
            onChange={(e) => onUpdate({ content: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb] transition-colors resize-none"
          />
        </div>
      )}

      {/* Style editing */}
      <div>
        <label className="block text-xs text-[#8888aa] mb-1">Font Size</label>
        <input
          type="number"
          value={element.style.fontSize || 16}
          onChange={(e) =>
            onUpdate({
              style: { ...element.style, fontSize: parseInt(e.target.value) || 16 },
            })
          }
          className="w-full px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb]"
        />
      </div>

      <div>
        <label className="block text-xs text-[#8888aa] mb-1">Color</label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={element.style.color || '#000000'}
            onChange={(e) =>
              onUpdate({
                style: { ...element.style, color: e.target.value },
              })
            }
            className="w-8 h-8 rounded border border-[rgba(255,255,255,0.1)] bg-transparent cursor-pointer"
          />
          <input
            type="text"
            value={element.style.color || '#000000'}
            onChange={(e) =>
              onUpdate({
                style: { ...element.style, color: e.target.value },
              })
            }
            className="flex-1 px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm font-mono focus:outline-none focus:border-[#4263eb]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-[#8888aa] mb-1">Font Weight</label>
        <select
          value={element.style.fontWeight || 'normal'}
          onChange={(e) =>
            onUpdate({
              style: { ...element.style, fontWeight: e.target.value },
            })
          }
          className="w-full px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb]"
        >
          <option value="normal">Normal</option>
          <option value="500">Medium</option>
          <option value="600">Semibold</option>
          <option value="bold">Bold</option>
          <option value="800">Extra Bold</option>
        </select>
      </div>

      <div>
        <label className="block text-xs text-[#8888aa] mb-1">Text Align</label>
        <select
          value={element.style.textAlign || 'left'}
          onChange={(e) =>
            onUpdate({
              style: { ...element.style, textAlign: e.target.value as any },
            })
          }
          className="w-full px-3 py-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white text-sm focus:outline-none focus:border-[#4263eb]"
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
      </div>

      {/* Position */}
      <div className="pt-3 border-t border-[rgba(255,255,255,0.06)]">
        <label className="block text-xs text-[#8888aa] mb-1">Position</label>
        <div className="grid grid-cols-2 gap-2">
          {(['x', 'y', 'width', 'height'] as const).map((prop) => (
            <div key={prop}>
              <span className="text-[10px] text-[#555] uppercase">{prop}</span>
              <input
                type="number"
                value={element.position[prop]}
                onChange={(e) =>
                  onUpdate({
                    position: {
                      ...element.position,
                      [prop]: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                className="w-full px-2 py-1.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded text-white text-xs focus:outline-none focus:border-[#4263eb]"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PageProperties({ page }: { page: CatalogPage }) {
  return (
    <div className="space-y-4">
      <div className="text-xs text-[#4263eb] uppercase tracking-wider">
        {page.pageType.replace('-', ' ')} Page
      </div>

      <div>
        <label className="block text-xs text-[#8888aa] mb-1">Background</label>
        <div className="text-sm text-white">{page.background.type}</div>
        <div className="mt-1 h-6 rounded" style={{ background: page.background.value }} />
      </div>

      <div>
        <label className="block text-xs text-[#8888aa] mb-1">Elements</label>
        <div className="space-y-1">
          {page.elements.map((el) => (
            <div
              key={el.id}
              className="text-xs px-2 py-1 bg-[rgba(255,255,255,0.03)] rounded flex items-center gap-2"
            >
              <span className="text-[#4263eb]">{el.type}</span>
              <span className="text-[#8888aa] truncate">
                {el.type === 'text' ? el.content.substring(0, 30) : el.id}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs text-[#8888aa] mb-1">Interactions</label>
        <div className="text-xs text-[#8888aa]">
          {page.interactions.length} interaction{page.interactions.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
}
