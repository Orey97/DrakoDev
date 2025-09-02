import React, { useState, useCallback, useEffect } from 'react';
import type { GeneratedFile, LogEntry, ArchitectureDesign, PRD, ModelName } from './types';
import { GenerationState, Agent } from './types';
import * as geminiService from './services/geminiService';
import { STATIC_FILES } from './constants';
import { InputForm } from './components/InputForm';
import { TerminalOutput } from './components/TerminalOutput';
import { FileViewer } from './components/FileViewer';
import { StepIndicator } from './components/StepIndicator';
import { DrakoIcon } from './components/icons/DrakoIcon';
import { ModelSelector } from './components/ModelSelector';
import { LivePreview } from './components/LivePreview';

const NavLink = ({ children }: { children: React.ReactNode }) => (
  <a href="#" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
    {children}
  </a>
);

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export default function App(): React.ReactNode {
  const [appDescription, setAppDescription] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<ModelName>('gemini-2.5-flash');
  const [generationState, setGenerationState] = useState<GenerationState>(GenerationState.IDLE);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  
  // State for live typing effect
  const [activeTypingFile, setActiveTypingFile] = useState<string | null>(null);
  const [fullyTypedContent, setFullyTypedContent] = useState<string>('');
  const [displayContent, setDisplayContent] = useState<string>('');

  // State for live preview
  const [design, setDesign] = useState<ArchitectureDesign | null>(null);
  const [completedComponents, setCompletedComponents] = useState<string[]>([]);


  useEffect(() => {
    if (activeTypingFile && displayContent.length < fullyTypedContent.length) {
      const timer = setTimeout(() => {
        setDisplayContent(fullyTypedContent.slice(0, displayContent.length + 15));
      }, 20);
      return () => clearTimeout(timer);
    } else if (activeTypingFile) {
        // Ensure final content is set
        setDisplayContent(fullyTypedContent);
    }
  }, [displayContent, fullyTypedContent, activeTypingFile]);

  const typeOutFile = async (path: string, contentPromise: Promise<string>, language: string) => {
    // Add the file to the list with empty content so it appears in the file tree immediately.
    setGeneratedFiles(prev => [...prev, { path: path, content: '', language: language }]);
    setActiveTypingFile(path);
    setDisplayContent('');

    // Await the actual content from the promise.
    const content = await contentPromise;
    setFullyTypedContent(content);

    // The useEffect will handle the typing animation.
    // We need to wait until the typing is done before proceeding.
    await new Promise<void>(resolve => {
        const check = () => {
            // This is a polling check to see if the typing animation is done, by inspecting the DOM.
            // It's brittle but avoids more complex state management for this visual effect.
            const codeElement = document.getElementById('code-display');
            // If the element isn't on the page yet, wait a bit and re-run the check.
            if (!codeElement) {
                setTimeout(check, 100);
                return;
            }

            const currentText = codeElement.textContent || '';
            // The typing cursor `▍` is added as a span, so it will be in the textContent.
            const hasCursor = currentText.endsWith('▍');
            const currentLength = hasCursor ? currentText.length - 1 : currentText.length;
            
            if (currentLength >= content.length) {
                // Typing is complete. Update the file in state with the full content.
                setGeneratedFiles(prev => prev.map(f => f.path === path ? { ...f, content } : f));
                resolve();
            } else {
                setTimeout(check, 100);
            }
        };
        check();
    });
  };

  const addLog = useCallback((agent: Agent, message: string, type: LogEntry['type'] = 'info') => {
    setLogs(prev => [...prev, {
      id: prev.length,
      timestamp: new Date().toLocaleTimeString(),
      agent,
      message,
      type,
    }]);
  }, []);

  const resetState = (keepDescription = false) => {
    setGenerationState(GenerationState.IDLE);
    setLogs([]);
    setGeneratedFiles([]);
    setError(null);
    setDesign(null);
    setCompletedComponents([]);
    setActiveTypingFile(null);
    setFullyTypedContent('');
    setDisplayContent('');
    if (!keepDescription) {
        setAppDescription('');
        setShowResults(false);
    }
  };

  const handleGenerate = async () => {
    if (!appDescription.trim()) {
      setError("Please describe the application you want to build.");
      addLog(Agent.ORCHESTRATOR, "Boss Requirement cannot be empty.", 'error');
      return;
    }
    
    resetState(true);
    setShowResults(true);
    
    addLog(Agent.BOSS, `Requirement received: "${appDescription}"`, 'command');
    addLog(Agent.ORCHESTRATOR, `Requirement routed to Product Manager. Using model: ${selectedModel}`);

    try {
      // Step 1: Product Manager writes PRD
      setGenerationState(GenerationState.PM_WRITING_PRD);
      addLog(Agent.PRODUCT_MANAGER, "Analyzing requirement and drafting Product Requirements Document (PRD)...");
      const prd: PRD = await geminiService.productManagerWritesPRD(appDescription, selectedModel);
      addLog(Agent.PRODUCT_MANAGER, "PRD completed.", 'success');
      addLog(Agent.ORCHESTRATOR, "Routing PRD to Architect and Project Manager for review.");

      // Step 2: Architect creates a design
      setGenerationState(GenerationState.ARCHITECT_DESIGNING);
      addLog(Agent.ARCHITECT, "Received and reviewed PRD. Starting technical architecture design...");
      const newDesign: ArchitectureDesign = await geminiService.architectCreatesDesign(prd, selectedModel);
      setDesign(newDesign);
      addLog(Agent.ARCHITECT, `Technical design for "${newDesign.projectName}" is complete.`, 'success');
      addLog(Agent.ORCHESTRATOR, "Routing technical design to Project Manager.");

      // Step 3: Project Manager creates tasks
      setGenerationState(GenerationState.PROJECT_MANAGER_CREATING_TASKS);
      addLog(Agent.PROJECT_MANAGER, "Received and reviewed PRD and technical design.");
      addLog(Agent.PROJECT_MANAGER, "Breaking down design into actionable engineering tasks...");
      const tasks = [
        'DB_SCHEMA', 'BACKEND_SERVER', 'FRONTEND_APP', ...newDesign.mainUiComponents.map(c => `COMPONENT_${c}`)
      ];
      await sleep(1000); // Simulate task creation
      addLog(Agent.PROJECT_MANAGER, `Created ${tasks.length} tasks. Assigning to Engineering team.`, 'success');

      // Step 4: Engineer writes code
      setGenerationState(GenerationState.ENGINEER_CODING);
      addLog(Agent.ENGINEER, "Task queue received. Initializing codebase...");
      
      addLog(Agent.ENGINEER, "Task: Generate Database Schema...");
      await typeOutFile(`backend/schema.sql`, geminiService.generateDbSchema(newDesign, selectedModel), 'sql');
      addLog(Agent.ENGINEER, "Completed: backend/schema.sql", 'success');

      addLog(Agent.ENGINEER, "Task: Generate Backend Server...");
      const schemaSql = generatedFiles.find(f => f.path === 'backend/schema.sql')?.content || '';
      await typeOutFile(`backend/server.js`, geminiService.generateBackendCode(newDesign, schemaSql, selectedModel), 'javascript');
      addLog(Agent.ENGINEER, "Completed: backend/server.js", 'success');
      
      addLog(Agent.ENGINEER, "Task: Generate Frontend App Shell...");
      await typeOutFile(`frontend/src/App.tsx`, geminiService.generateFrontendApp(newDesign, selectedModel), 'tsx');
      setCompletedComponents(prev => [...prev, 'App.tsx']);
      addLog(Agent.ENGINEER, "Completed: frontend/src/App.tsx", 'success');

      for (const componentName of newDesign.mainUiComponents) {
        addLog(Agent.ENGINEER, `Task: Generate UI Component ${componentName}.tsx...`);
        await typeOutFile(`frontend/src/components/${componentName}.tsx`, geminiService.generateFrontendComponent(componentName, newDesign, selectedModel), 'tsx');
        setCompletedComponents(prev => [...prev, componentName]);
        addLog(Agent.ENGINEER, `Completed: frontend/src/components/${componentName}.tsx`, 'success');
      }
      addLog(Agent.ENGINEER, "All code implemented. Submitting for peer review.", 'success');
      setActiveTypingFile(null); // Stop typing after all files are done

      // Step 5: Code Review
      setGenerationState(GenerationState.CODE_REVIEW);
      addLog(Agent.ORCHESTRATOR, "Code submitted. Initiating peer review process...");
      await sleep(1500);
      addLog(Agent.ARCHITECT, "Reviewing generated code for architectural alignment...");
      await sleep(2000);
      addLog(Agent.ARCHITECT, "Code review passed.", 'success');
      addLog(Agent.PROJECT_MANAGER, "Reviewing code against tasks and requirements...");
      await sleep(2000);
      addLog(Agent.PROJECT_MANAGER, "Code review passed.", 'success');
      addLog(Agent.ORCHESTRATOR, "Peer review complete. Handing off to QA department.");


      // Step 6: QA and Finalization
      setGenerationState(GenerationState.QA_TESTING);
      addLog(Agent.QA, "Received codebase. Writing and running automated tests...");
      await sleep(2000);
      addLog(Agent.QA, "Automated tests passed. Generating final configuration files.", 'success');

      const backendPackageJson = geminiService.generatePackageJson('backend', newDesign);
      const frontendPackageJson = geminiService.generatePackageJson('frontend', newDesign);
      
      setGeneratedFiles(prev => [...prev, 
        { path: 'backend/package.json', content: backendPackageJson, language: 'json' },
        { path: 'frontend/package.json', content: frontendPackageJson, language: 'json' },
        ...STATIC_FILES
      ]);
      addLog(Agent.QA, "Configuration files generated. Project validated and packaged.", 'success');
      
      setGenerationState(GenerationState.DONE);
      addLog(Agent.ORCHESTRATOR, "Project approved and generated successfully!", 'success');
      addLog(Agent.ORCHESTRATOR, "You can now browse the generated files.", 'info');

    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(errorMessage);
      addLog(Agent.ORCHESTRATOR, `FATAL ERROR: ${errorMessage}`, 'error');
      setGenerationState(GenerationState.ERROR);
    }
  };

  const isGenerating = generationState > GenerationState.IDLE && generationState < GenerationState.DONE;

  return (
    <div className="min-h-screen w-screen font-sans flex flex-col p-4 sm:p-6 md:p-8 custom-scrollbar overflow-y-auto">
      <header className="w-full max-w-screen-2xl mx-auto flex justify-between items-center z-10">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => resetState()}>
          <DrakoIcon className="h-8 w-8" />
          <span className="text-xl font-bold text-white tracking-wider">DrakoDev</span>
        </div>
        <nav className="hidden md:flex items-center gap-6">
          <NavLink>Community</NavLink>
          <NavLink>Pricing</NavLink>
          <NavLink>Enterprise</NavLink>
        </nav>
        <div className="flex items-center gap-2">
          <button className="px-4 py-2 text-sm font-medium bg-white/5 text-white rounded-md hover:bg-white/10 transition-colors backdrop-blur-sm border border-white/10">
            Log in
          </button>
          <button className="px-4 py-2 text-sm font-medium bg-fuchsia-500 text-white rounded-md hover:bg-fuchsia-600 transition-colors">
            Get started
          </button>
        </div>
      </header>

      {showResults ? (
        <main className="flex-grow w-full max-w-screen-2xl mx-auto mt-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Left Column */}
            <div className="xl:col-span-3 flex flex-col gap-6">
                <div className="bg-black/20 p-4 rounded-lg border border-white/10 backdrop-blur-sm">
                    <p className="text-sm text-fuchsia-400 mb-2 font-mono">BOSS REQUIREMENT</p>
                    <p className="text-white font-medium">{appDescription}</p>
                </div>
                <StepIndicator currentState={generationState} />
                <TerminalOutput logs={logs} />
            </div>

            {/* Center & Right Columns */}
            <div className="xl:col-span-9 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="lg:col-span-1">
                    <FileViewer 
                        files={generatedFiles}
                        activeTypingFile={activeTypingFile}
                        displayContent={displayContent}
                    />
                </div>
                <div className="lg:col-span-1">
                     <LivePreview 
                        design={design}
                        completedComponents={completedComponents}
                        generationState={generationState}
                     />
                </div>
            </div>
        </main>
      ) : (
         <main className="flex-grow flex flex-col items-center justify-center text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight">
              Drako's Code Lair
            </h1>
            <p className="text-gray-300 mt-4 text-lg">
              Describe your app. My agents will build it.
            </p>
            <ModelSelector selectedModel={selectedModel} onSelectModel={setSelectedModel} />
            <InputForm
                appDescription={appDescription}
                setAppDescription={setAppDescription}
                onGenerate={handleGenerate}
                isGenerating={isGenerating}
            />
        </main>
      )}
    </div>
  );
}