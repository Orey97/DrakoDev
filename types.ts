export interface PRD {
  title: string;
  userStories: string[];
  coreFunctionality: string[];
}

export interface ArchitectureDesign {
  projectName: string;
  coreEntities: string[];
  apiEndpoints: { 
    method: 'GET' | 'POST' | 'PUT' | 'DELETE'; 
    path: string; 
    description: string 
  }[];
  mainUiComponents: string[];
}

export interface GeneratedFile {
  path: string;
  content: string;
  language: string;
}

export enum Agent {
  ORCHESTRATOR = "Drako",
  BOSS = "Boss",
  PRODUCT_MANAGER = "PM",
  ARCHITECT = "Architect",
  PROJECT_MANAGER = "ProjectManager",
  ENGINEER = "Engineer",
  QA = "QA",
}

export interface LogEntry {
  id: number;
  timestamp: string;
  agent: Agent;
  message: string;
  type: 'info' | 'success' | 'error' | 'command';
}

export type ModelName = 'gemini-2.5-flash' | 'llama-3' | 'mixtral-8x7b';

export enum GenerationState {
  IDLE,
  PM_WRITING_PRD,
  ARCHITECT_DESIGNING,
  PROJECT_MANAGER_CREATING_TASKS,
  ENGINEER_CODING,
  CODE_REVIEW,
  QA_TESTING,
  DONE,
  ERROR,
}