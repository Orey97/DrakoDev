import React, { useState, useEffect } from 'react';
import type { GeneratedFile } from '../types';
import { Agent } from '../types';

interface FileViewerProps {
  files: GeneratedFile[];
  activeTypingFile: string | null;
  displayContent: string;
}

export function FileViewer({ files, activeTypingFile, displayContent }: FileViewerProps): React.ReactNode {
  const [selectedFile, setSelectedFile] = useState<GeneratedFile | null>(null);
  const [copyButtonText, setCopyButtonText] = useState('Copy Code');

  useEffect(() => {
    // On first load, if no file is selected, select the first one available.
    if (!selectedFile && files.length > 0) {
      setSelectedFile(files[0]);
    }
  }, [files, selectedFile]);

  useEffect(() => {
    // When a new file starts "typing", automatically select it to focus the view.
    // The user is free to click on other files afterwards.
    if (activeTypingFile) {
      const fileToSelect = files.find(f => f.path === activeTypingFile);
      if (fileToSelect) {
        setSelectedFile(fileToSelect);
      }
    }
  }, [activeTypingFile]); // This effect now ONLY runs when the active typing file changes.

  const handleCopy = () => {
    if (selectedFile) {
      const contentToCopy = activeTypingFile === selectedFile.path ? displayContent : selectedFile.content;
      navigator.clipboard.writeText(contentToCopy);
      setCopyButtonText('Copied!');
      setTimeout(() => setCopyButtonText('Copy Code'), 2000);
    }
  };

  const fileTree = files.reduce((acc, file) => {
    const parts = file.path.split('/');
    let currentLevel = acc;
  
    parts.forEach((part, index) => {
      if (index === parts.length - 1) { // It's a file
        currentLevel[part] = file;
      } else { // It's a directory
        if (!currentLevel[part]) {
          currentLevel[part] = {};
        }
        currentLevel = currentLevel[part] as Record<string, unknown>;
      }
    });
  
    return acc;
  }, {} as Record<string, unknown>);

  const Tree = ({ data, level = 0 }: {data: Record<string, unknown>, level?: number}): React.ReactNode => {
    return (
      <div style={{ paddingLeft: `${level * 16}px` }}>
        {Object.entries(data).sort(([a], [b]) => a.localeCompare(b)).map(([name, content]) => {
          if ((content as GeneratedFile).path) { // It's a file
            const file = content as GeneratedFile;
            return (
              <div key={file.path}>
                <button 
                  onClick={() => setSelectedFile(file)}
                  className={`text-left w-full px-2 py-1 rounded text-sm transition-colors ${selectedFile?.path === file.path ? 'bg-fuchsia-500/20 text-fuchsia-300' : 'text-gray-300 hover:bg-white/10'}`}
                >
                  📄 {name}
                </button>
              </div>
            );
          } else { // It's a directory
            return (
              <div key={name}>
                <p className="font-bold text-gray-400 py-1 px-2 text-sm">📁 {name}</p>
                <Tree data={content as Record<string, unknown>} level={level + 1} />
              </div>
            );
          }
        })}
      </div>
    );
  };
  
  const content = selectedFile?.path === activeTypingFile ? displayContent : selectedFile?.content;
  const isSelectedFileBeingTyped = selectedFile?.path === activeTypingFile;

  return (
    <div className="font-mono bg-black/20 rounded-lg border border-white/10 shadow-lg flex flex-col h-full backdrop-blur-sm">
      <div className="p-4 border-b border-white/10 overflow-y-auto custom-scrollbar flex-shrink-0" style={{maxHeight: '33%'}}>
        <h3 className="text-lg font-semibold mb-2 text-gray-200">File System</h3>
        <Tree data={fileTree} />
      </div>
      <div className="flex-grow flex flex-col min-h-0">
        {selectedFile ? (
          <>
            <div className="p-4 flex justify-between items-center border-b border-white/10 bg-black/20 flex-shrink-0">
              <div className="flex flex-col">
                <p className="text-sm font-semibold text-gray-300">{selectedFile.path}</p>
                {isSelectedFileBeingTyped && (
                   <p className="text-xs text-cyan-400 animate-pulse">{Agent.ENGINEER} @ work...</p>
                )}
              </div>
              <button
                onClick={handleCopy}
                className="px-3 py-1 text-xs font-medium text-gray-200 bg-white/10 rounded hover:bg-white/20 transition"
              >
                {copyButtonText}
              </button>
            </div>
            <div className="flex-grow p-4 overflow-auto bg-black/30 custom-scrollbar">
              <pre className="text-sm">
                <code id="code-display" className={`language-${selectedFile.language}`}>
                  {content}
                  {isSelectedFileBeingTyped && <span className="animate-pulse">▍</span>}
                </code>
              </pre>
            </div>
          </>
        ) : (
          <div className="flex-grow flex items-center justify-center text-gray-500">
            <p>Waiting for file generation...</p>
          </div>
        )}
      </div>
    </div>
  );
}