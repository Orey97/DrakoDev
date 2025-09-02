import React from 'react';
import { PlusIcon } from './icons/PlusIcon';
import { GlobeIcon } from './icons/GlobeIcon';
import { ArrowUpIcon } from './icons/ArrowUpIcon';

interface InputFormProps {
  appDescription: string;
  setAppDescription: (value: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export function InputForm({ appDescription, setAppDescription, onGenerate, isGenerating }: InputFormProps): React.ReactNode {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isGenerating && appDescription.trim()) {
        onGenerate();
      }
    }
  };

  return (
    <div className="w-full max-w-2xl mt-6">
      <div className="relative bg-black/30 border border-white/10 rounded-2xl shadow-2xl p-4 backdrop-blur-lg">
        <textarea
          id="app-description"
          rows={3}
          className="block w-full text-base text-gray-200 bg-transparent rounded-lg border-none placeholder-gray-500 focus:ring-0 resize-none pr-12"
          placeholder="I require a web application for..."
          value={appDescription}
          onChange={(e) => setAppDescription(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isGenerating}
          aria-label="Application Description"
        ></textarea>
        <div className="absolute top-2 left-2 text-fuchsia-500 transform -translate-x-1/2 -translate-y-1/2 opacity-50">
            ◆
        </div>
        <div className="absolute bottom-2 left-2 text-fuchsia-500 transform -translate-x-1/2 translate-y-1/2 opacity-50">
            ◆
        </div>
        <div className="mt-2 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <button className="h-8 w-8 flex items-center justify-center bg-white/10 rounded-full text-gray-300 hover:bg-white/20 transition-colors">
              <PlusIcon />
            </button>
            <button className="flex items-center gap-1.5 px-3 h-8 bg-white/10 rounded-full text-gray-300 hover:bg-white/20 transition-colors text-sm">
              <GlobeIcon />
              Public
            </button>
          </div>
          <button
            onClick={onGenerate}
            disabled={isGenerating || !appDescription.trim()}
            className="h-9 w-9 flex items-center justify-center bg-fuchsia-600 rounded-full text-white hover:bg-fuchsia-500 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
            aria-label="Generate Application"
          >
            {isGenerating ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <ArrowUpIcon />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}