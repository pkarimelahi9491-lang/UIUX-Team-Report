'use client';

import { useState, useRef, useEffect } from 'react';
import { useProjectStore } from '@/lib/store/project-store';
import { Sparkles, Send, Loader, Check, AlertCircle, Command } from 'lucide-react';

export function AICommandBar() {
  const { executeAICommand, aiCommands, currentPage } = useProjectStore();
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const commandsEndRef = useRef<HTMLDivElement>(null);

  const recentCommands = aiCommands.slice(-5);

  useEffect(() => {
    commandsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [recentCommands.length]);

  const handleSubmit = async () => {
    if (!input.trim()) return;
    const command = input.trim();
    setInput('');
    await executeAICommand(command);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-3 glass-strong rounded-full text-sm text-[#8888aa] hover:text-white transition-all hover:shadow-[0_0_30px_rgba(66,99,235,0.3)] z-50"
      >
        <Command className="w-4 h-4 text-[#4263eb]" />
        AI Command Bar
        <span className="text-xs text-[#555]">Ctrl+K</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      {/* Recent commands */}
      {recentCommands.length > 0 && (
        <div className="max-w-3xl mx-auto mb-2 px-4">
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {recentCommands.map((cmd) => (
              <div
                key={cmd.id}
                className="flex items-center gap-2 text-xs px-3 py-1.5 glass rounded-lg"
              >
                {cmd.status === 'complete' ? (
                  <Check className="w-3 h-3 text-[#20c997] shrink-0" />
                ) : cmd.status === 'error' ? (
                  <AlertCircle className="w-3 h-3 text-red-400 shrink-0" />
                ) : cmd.status === 'processing' ? (
                  <Loader className="w-3 h-3 text-[#4263eb] animate-spin shrink-0" />
                ) : (
                  <Sparkles className="w-3 h-3 text-[#8888aa] shrink-0" />
                )}
                <span className="text-[#8888aa]">{cmd.input}</span>
                {cmd.result && (
                  <span className="text-[#20c997] ml-auto">
                    ✓ {cmd.result.message}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Command input */}
      <div className="glass-strong border-t border-[rgba(255,255,255,0.06)] p-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4263eb] to-[#748ffc] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder={
              currentPage
                ? `Ask AI to edit this page... (e.g., "Make this page more premium")`
                : 'Ask AI to help with your catalog...'
            }
            className="flex-1 px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-xl text-white placeholder-[#555] focus:outline-none focus:border-[#4263eb] transition-colors"
          />
          <button
            onClick={handleSubmit}
            disabled={!input.trim()}
            className="p-2.5 bg-[#4263eb] rounded-xl text-white hover:bg-[#3b5bdb] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2.5 text-[#555] hover:text-white transition-colors"
          >
            <span className="text-xs">ESC</span>
          </button>
        </div>

        {/* Quick suggestions */}
        <div className="max-w-3xl mx-auto mt-2 flex gap-2 flex-wrap">
          {[
            'Make this page more premium',
            'Create a benefit-based image',
            'Make the headline shorter',
            'Move the CTA higher',
            'Change to minimal style',
            'Create a lifestyle image',
          ].map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => {
                setInput(suggestion);
                inputRef.current?.focus();
              }}
              className="px-3 py-1 text-xs text-[#8888aa] bg-[rgba(255,255,255,0.03)] rounded-full hover:bg-[rgba(255,255,255,0.06)] hover:text-white transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
