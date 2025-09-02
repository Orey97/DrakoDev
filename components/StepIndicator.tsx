import React from 'react';
import { GenerationState } from '../types';
import { CheckIcon } from './icons/CheckIcon';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { PMIcon } from './icons/PMIcon';
import { ArchitectIcon } from './icons/ArchitectIcon';
import { EngineerIcon } from './icons/EngineerIcon';
import { QAIcon } from './icons/QAIcon';
import { ProjectManagerIcon } from './icons/ProjectManagerIcon';
import { ReviewIcon } from './icons/ReviewIcon';

const steps = [
  { state: GenerationState.PM_WRITING_PRD, icon: <PMIcon />, text: 'Product Manager: Write PRD' },
  { state: GenerationState.ARCHITECT_DESIGNING, icon: <ArchitectIcon />, text: 'Architect: Design System' },
  { state: GenerationState.PROJECT_MANAGER_CREATING_TASKS, icon: <ProjectManagerIcon />, text: 'Project Manager: Create Tasks' },
  { state: GenerationState.ENGINEER_CODING, icon: <EngineerIcon />, text: 'Engineer: Write Code' },
  { state: GenerationState.CODE_REVIEW, icon: <ReviewIcon />, text: 'Peer Review: Validate Code' },
  { state: GenerationState.QA_TESTING, icon: <QAIcon />, text: 'QA: Finalize & Test' },
];

const getStepStatus = (currentState: GenerationState, stepState: GenerationState): 'active' | 'completed' | 'pending' => {
  if (currentState === GenerationState.ERROR && currentState < stepState) return 'pending';
  if (currentState === stepState) return 'active';
  if (currentState > stepState || currentState === GenerationState.DONE) return 'completed';
  return 'pending';
};

export function StepIndicator({ currentState }: { currentState: GenerationState }): React.ReactNode {
  return (
    <div className="bg-black/20 p-6 rounded-lg border border-white/10 shadow-lg backdrop-blur-sm">
      <h3 className="mb-4 text-sm font-medium text-fuchsia-400 font-mono">AGENT WORKFLOW</h3>
      <div className="space-y-4">
        {steps.map((step, index) => {
          const status = getStepStatus(currentState, step.state);
          return (
            <div key={index} className="flex items-center gap-4">
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300
                ${status === 'completed' ? 'bg-green-500/80 text-white' : ''}
                ${status === 'active' ? 'bg-fuchsia-500/80 text-white' : ''}
                ${status === 'pending' ? 'bg-gray-700/50 text-gray-400' : ''}
              `}>
                {status === 'active' ? <SpinnerIcon /> : status === 'completed' ? <CheckIcon /> : step.icon}
              </div>
              <span className={`font-medium transition-colors duration-300
                ${status === 'completed' ? 'text-green-400' : ''}
                ${status === 'active' ? 'text-fuchsia-300' : ''}
                ${status === 'pending' ? 'text-gray-500' : ''}
              `}>
                {step.text}
              </span>
            </div>
          );
        })}
        {currentState === GenerationState.ERROR && (
           <div className="flex items-center gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-red-500/80 text-white">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="font-medium text-red-400">
                Process Failed
              </span>
            </div>
        )}
      </div>
    </div>
  );
}