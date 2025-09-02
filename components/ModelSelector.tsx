import React from 'react';
import type { ModelName } from '../types';

const models: { id: ModelName; name: string }[] = [
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash' },
  { id: 'llama-3', name: 'Llama 3' },
  { id: 'mixtral-8x7b', name: 'Mixtral 8x7B' },
];

interface ModelSelectorProps {
  selectedModel: ModelName;
  onSelectModel: (model: ModelName) => void;
}

export function ModelSelector({ selectedModel, onSelectModel }: ModelSelectorProps): React.ReactNode {
  return (
    <div className="mt-8 mb-4 flex items-center justify-center gap-2 p-1 bg-black/20 border border-white/10 rounded-full backdrop-blur-sm">
      {models.map((model) => (
        <button
          key={model.id}
          onClick={() => onSelectModel(model.id)}
          className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 ${
            selectedModel === model.id
              ? 'bg-fuchsia-600 text-white shadow-lg'
              : 'bg-transparent text-gray-400 hover:bg-white/10 hover:text-gray-200'
          }`}
        >
          {model.name}
        </button>
      ))}
    </div>
  );
}
