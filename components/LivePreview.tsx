import React from 'react';
import type { ArchitectureDesign } from '../types';
import { GenerationState } from '../types';
import { DrakoIcon } from './icons/DrakoIcon';

interface LivePreviewProps {
    design: ArchitectureDesign | null;
    completedComponents: string[];
    generationState: GenerationState;
}

export function LivePreview({ design, completedComponents, generationState }: LivePreviewProps): React.ReactNode {
    const isBuildingFrontend = generationState >= GenerationState.ENGINEER_CODING && generationState < GenerationState.DONE;

    return (
        <div className="bg-black/20 rounded-lg border border-white/10 shadow-lg flex flex-col h-full backdrop-blur-sm p-4">
            <h3 className="text-lg font-semibold mb-4 text-gray-200 font-mono">App Blueprint</h3>
            <div className="flex-grow bg-gray-900/50 rounded-md border border-dashed border-white/10 p-6 flex items-center justify-center">
                {generationState < GenerationState.ARCHITECT_DESIGNING && (
                    <div className="text-center text-gray-500">
                        <DrakoIcon className="h-12 w-12 mx-auto mb-4 animate-pulse" />
                        <p>Awaiting architectural design...</p>
                    </div>
                )}

                {design && generationState >= GenerationState.ARCHITECT_DESIGNING && (
                    <div className="w-full h-full bg-white/5 rounded-lg p-4 flex flex-col gap-4 animate-fadeIn">
                        <div className="text-center p-3 bg-black/30 rounded-md">
                            <h4 className="font-bold text-white">{design.projectName}</h4>
                        </div>
                        <div className="flex-grow border-2 border-dashed border-gray-600 rounded-lg p-4 flex flex-col gap-3 overflow-y-auto custom-scrollbar">
                            {design.mainUiComponents.map(compName => {
                                const isCompleted = completedComponents.includes(compName);
                                return (
                                    <div
                                        key={compName}
                                        className={`p-3 rounded-md text-sm transition-all duration-500 transform ${
                                            isCompleted
                                                ? 'bg-fuchsia-500/30 border-fuchsia-500 text-fuchsia-200 translate-x-0 opacity-100 scale-100'
                                                : 'bg-gray-700/50 border-gray-600 text-gray-400 translate-x-[-20px] opacity-0 scale-95'
                                        }`}
                                        style={{ transitionDelay: isCompleted ? `${design.mainUiComponents.indexOf(compName) * 100}ms` : '0ms' }}
                                    >
                                        &lt;{compName} /&gt;
                                    </div>
                                );
                            })}
                            {!isBuildingFrontend && generationState > GenerationState.ARCHITECT_DESIGNING && design.mainUiComponents.length === 0 && (
                                <p className="text-gray-500 text-center text-sm">No UI components defined in the design.</p>
                            )}
                             {isBuildingFrontend && completedComponents.length < design.mainUiComponents.length && (
                                 <div className="p-3 rounded-md text-sm bg-gray-700/50 border-gray-600 text-gray-400 animate-pulse">
                                     Building...
                                 </div>
                             )}
                        </div>
                    </div>
                )}
            </div>
             <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.5s ease-out forwards;
                }
            `}</style>
        </div>
    );
}