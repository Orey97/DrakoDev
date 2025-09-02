import React, { useRef, useEffect } from 'react';
import type { LogEntry } from '../types';
import { Agent } from '../types';

interface TerminalOutputProps {
  logs: LogEntry[];
}

const getLogColor = (type: LogEntry['type']) => {
  switch (type) {
    case 'success':
      return 'text-green-400';
    case 'error':
      return 'text-red-400';
    case 'command':
      return 'text-fuchsia-400';
    default:
      return 'text-gray-400';
  }
};

const getAgentColor = (agent: Agent) => {
    switch(agent) {
        case Agent.BOSS: return 'text-fuchsia-400 font-bold';
        case Agent.PRODUCT_MANAGER: return 'text-sky-400';
        case Agent.ARCHITECT: return 'text-amber-400';
        case Agent.PROJECT_MANAGER: return 'text-lime-400';
        case Agent.ENGINEER: return 'text-cyan-400';
        case Agent.QA: return 'text-green-400';
        case Agent.ORCHESTRATOR: return 'text-violet-400 font-bold';
        default: return 'text-gray-500';
    }
}

export function TerminalOutput({ logs }: TerminalOutputProps): React.ReactNode {
  const endOfLogsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfLogsRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);
  
  return (
    <div className="font-mono bg-black/20 p-4 rounded-lg border border-white/10 shadow-inner overflow-y-auto custom-scrollbar backdrop-blur-sm flex-grow">
      <div className="flex flex-col gap-2">
        {logs.map(log => (
          <div key={log.id} className="flex items-start text-sm">
            <span className="text-gray-600 mr-3 select-none">{log.timestamp}</span>
            <span className={`w-28 flex-shrink-0 mr-2 font-semibold ${getAgentColor(log.agent)}`}>
              [{log.agent}]
            </span>
            <p className={`whitespace-pre-wrap break-words ${getLogColor(log.type)}`}>
              {log.message}
            </p>
          </div>
        ))}
         <div ref={endOfLogsRef} />
      </div>
    </div>
  );
}