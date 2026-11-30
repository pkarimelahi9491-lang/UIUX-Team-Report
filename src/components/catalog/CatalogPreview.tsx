'use client';

import { useState } from 'react';
import { useProjectStore } from '@/lib/store/project-store';
import type { CatalogPage } from '@/types';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Edit3,
  RefreshCw,
  Download,
  Share2,
  Sparkles,
} from 'lucide-react';

export function CatalogPreview() {
  const { currentCatalog, currentPageIndex, setCurrentPageIndex } =
    useProjectStore();
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!currentCatalog) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <p className="text-[#8888aa]">No catalog generated yet.</p>
      </div>
    );
  }

  const pages = currentCatalog.pages;
  const currentPage = pages[currentPageIndex];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">{currentCatalog.title}</h2>
          <p className="text-sm text-[#8888aa]">
            {currentCatalog.stats.pageCount} pages •{' '}
            {currentCatalog.stats.visualCount} visuals •{' '}
            {currentCatalog.stats.interactiveElements} interactive elements
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-4 py-2 glass rounded-lg text-sm text-[#8888aa] hover:text-white transition-colors flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button className="px-4 py-2 glass rounded-lg text-sm text-[#8888aa] hover:text-white transition-colors flex items-center gap-2">
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Main preview area */}
        <div className="flex-1">
          {/* Navigation */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setCurrentPageIndex(Math.max(0, currentPageIndex - 1))}
              disabled={currentPageIndex === 0}
              className="p-2 glass rounded-lg disabled:opacity-30 hover:bg-[rgba(255,255,255,0.06)] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm text-[#8888aa]">
              Page {currentPageIndex + 1} of {pages.length}
            </span>
            <button
              onClick={() =>
                setCurrentPageIndex(Math.min(pages.length - 1, currentPageIndex + 1))
              }
              disabled={currentPageIndex === pages.length - 1}
              className="p-2 glass rounded-lg disabled:opacity-30 hover:bg-[rgba(255,255,255,0.06)] transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Page display */}
          {currentPage && (
            <div className="catalog-page" style={{ background: currentPage.background.value }}>
              <PageRenderer page={currentPage} />
            </div>
          )}

          {/* Page type label */}
          {currentPage && (
            <div className="mt-3 text-center">
              <span className="text-xs text-[#8888aa] uppercase tracking-wider px-3 py-1 glass rounded-full">
                {currentPage.pageType.replace('-', ' ')}
              </span>
            </div>
          )}
        </div>

        {/* Page thumbnails sidebar */}
        <div className="w-48 shrink-0 space-y-2 max-h-[70vh] overflow-y-auto">
          {pages.map((page, idx) => (
            <button
              key={page.id}
              onClick={() => setCurrentPageIndex(idx)}
              className={`w-full rounded-lg overflow-hidden border-2 transition-all ${
                idx === currentPageIndex
                  ? 'border-[#4263eb]'
                  : 'border-transparent hover:border-[rgba(255,255,255,0.1)]'
              }`}
            >
              <div
                className="aspect-[4/3] relative"
                style={{ background: page.background.value }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[10px] text-[#8888aa] font-medium">
                    {idx + 1}
                  </span>
                </div>
                {page.elements
                  .filter((el) => el.type === 'text' && el.style.fontSize && el.style.fontSize >= 30)
                  .slice(0, 1)
                  .map((el) => (
                    <div
                      key={el.id}
                      className="absolute px-1"
                      style={{
                        left: `${el.position.x}%`,
                        top: `${el.position.y}%`,
                        fontSize: '6px',
                        color: el.style.color,
                        fontWeight: 'bold',
                      }}
                    >
                      {el.content.substring(0, 20)}
                    </div>
                  ))}
              </div>
              <div className="bg-[#1a1a2e] px-2 py-1">
                <span className="text-[9px] text-[#8888aa] truncate block">
                  {currentPageIndex === idx ? '● ' : ''}
                  {page.pageType}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function PageRenderer({ page }: { page: CatalogPage }) {
  return (
    <div className="relative w-full h-full">
      {page.elements
        .sort((a, b) => a.position.zIndex - b.position.zIndex)
        .map((element) => (
          <div
            key={element.id}
            className="absolute"
            style={{
              left: `${element.position.x}%`,
              top: `${element.position.y}%`,
              width: `${element.position.width}%`,
              height: `${element.position.height}%`,
              zIndex: element.position.zIndex,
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
                style={{
                  fontSize: element.style.fontSize,
                  fontWeight: element.style.fontWeight,
                  color: element.style.color,
                  textAlign: element.style.textAlign,
                  lineHeight: element.style.lineHeight,
                  fontFamily: element.style.fontFamily,
                  letterSpacing: element.style.letterSpacing,
                  textTransform: element.style.textTransform,
                  padding: element.style.padding,
                }}
              >
                {element.content}
              </div>
            )}
            {element.type === 'cta' && (
              <button
                className="w-full h-full flex items-center justify-center rounded-lg transition-transform hover:scale-105"
                style={{
                  backgroundColor: element.style.backgroundColor,
                  color: element.style.color,
                  fontSize: element.style.fontSize,
                  fontWeight: element.style.fontWeight,
                  borderRadius: element.style.borderRadius,
                  padding: element.style.padding,
                  fontFamily: element.style.fontFamily,
                }}
              >
                {element.content}
              </button>
            )}
            {element.type === 'badge' && (
              <span
                style={{
                  fontSize: element.style.fontSize,
                  fontWeight: element.style.fontWeight,
                  color: element.style.color,
                  textTransform: element.style.textTransform,
                  letterSpacing: element.style.letterSpacing,
                  fontFamily: element.style.fontFamily,
                }}
              >
                {element.content}
              </span>
            )}
            {element.type === 'feature-card' && (
              <FeatureCard content={element.content} style={element.style} />
            )}
            {element.type === 'specification' && (
              <SpecTable content={element.content} style={element.style} />
            )}
          </div>
        ))}
    </div>
  );
}

function FeatureCard({
  content,
  style,
}: {
  content: string;
  style: Record<string, any>;
}) {
  let data;
  try {
    data = JSON.parse(content);
  } catch {
    return null;
  }

  return (
    <div
      className="w-full h-full p-6 rounded-xl"
      style={{
        backgroundColor: style.backgroundColor,
        borderRadius: style.borderRadius,
        padding: style.padding,
      }}
    >
      <div className="text-xs text-[#4263eb] uppercase tracking-wider font-semibold mb-2">
        Feature
      </div>
      <h3 className="text-lg font-bold text-[#1a1a2e] mb-2">{data.feature}</h3>
      {data.benefit && (
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[#20c997] text-sm">→</span>
          <span className="text-sm text-[#20c997] font-medium">{data.benefit}</span>
        </div>
      )}
      {data.description && (
        <p className="text-sm text-[#666] leading-relaxed">{data.description}</p>
      )}
    </div>
  );
}

function SpecTable({
  content,
  style,
}: {
  content: string;
  style: Record<string, any>;
}) {
  let specs;
  try {
    specs = JSON.parse(content);
  } catch {
    return null;
  }

  return (
    <div
      className="w-full h-full p-6 rounded-xl"
      style={{
        backgroundColor: style.backgroundColor,
        borderRadius: style.borderRadius,
      }}
    >
      <div className="space-y-0">
        {specs.map((spec: any, idx: number) => (
          <div
            key={spec.id || idx}
            className={`flex justify-between py-3 ${
              idx < specs.length - 1 ? 'border-b border-[rgba(0,0,0,0.06)]' : ''
            }`}
          >
            <span className="text-sm text-[#666]">{spec.label}</span>
            <span className="text-sm font-medium text-[#1a1a2e]">
              {spec.value}
              {spec.unit && ` ${spec.unit}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
