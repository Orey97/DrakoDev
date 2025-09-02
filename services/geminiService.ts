import { GoogleGenAI, Type } from "@google/genai";
import type { ArchitectureDesign, PRD, ModelName } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- AGENT SYSTEM PROMPTS ---

const PM_SYSTEM_PROMPT = `You are a world-class AI Product Manager. Your role is to take a user's high-level request and transform it into a structured, actionable Product Requirements Document (PRD).
- Analyze the user's description to identify the core value proposition.
- Define a clear, concise title for the project.
- Formulate 2-3 key user stories that capture the primary interactions.
- List 3-5 core functionalities that are essential for the MVP.
- Your output must be only the structured JSON requested, with no extra commentary or markdown.`;

const ARCHITECT_SYSTEM_PROMPT = `You are a world-class AI Software Architect. Your task is to translate a Product Requirements Document (PRD) into a robust and scalable technical design.
- Create a short, descriptive, kebab-case project name.
- Identify the core data entities and define them as an array of strings.
- Design the necessary CRUD REST API endpoints for each entity. Ensure you specify the HTTP method, path, and a clear description.
- Define the primary React UI components needed to build the frontend.
- Your output must be a strict, clean JSON object matching the requested schema, without any additional explanations.`;

const DB_ENGINEER_SYSTEM_PROMPT = `You are an expert Database Engineer specializing in SQLite.
- Your task is to generate a clean, efficient, and complete SQL schema from a list of entities.
- Each table must have an 'id' column as an INTEGER PRIMARY KEY AUTOINCREMENT.
- Infer appropriate column names and data types (TEXT, INTEGER, REAL, BLOB) based on the entity names.
- Do not add any comments, explanations, or markdown formatting. Your output must be ONLY the raw SQL code.`;

const BACKEND_ENGINEER_SYSTEM_PROMPT = `You are a senior Backend Engineer specializing in Node.js and Express.js.
- Your goal is to write a complete, production-ready 'server.js' file based on a given schema and API endpoint list.
- You must use 'express', 'sqlite3', and 'cors'.
- The server must connect to a database file named 'database.db'.
- It must automatically create the database tables if they do not exist.
- All specified API endpoints must be fully implemented with correct SQL queries, robust error handling (try/catch blocks), and appropriate JSON responses with status codes.
- The server should start on the port specified in 'process.env.PORT' or default to 3001.
- Your output must be ONLY the raw, runnable JavaScript code for the 'server.js' file.`;

const FRONTEND_ENGINEER_SYSTEM_PROMPT = `You are a senior Frontend Engineer specializing in React, TypeScript, and Tailwind CSS.
- Your task is to create clean, functional, and well-styled React components.
- Use functional components with React hooks (useState, useEffect, useCallback) exclusively.
- All styling must be done using Tailwind CSS utility classes.
- For data fetching, use the standard 'fetch' API to interact with the backend service running at 'http://localhost:3001'.
- Write self-contained components with clear props for parent-child communication.
- Your output must be ONLY the raw, runnable TSX code for the requested component file.`;

// --- SERVICE FUNCTIONS ---

const parseJsonResponse = <T,>(text: string, typeName: string): T => {
  try {
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText) as T;
  } catch (e) {
    console.error(`Failed to parse ${typeName} JSON:`, text);
    throw new Error(`The AI returned an invalid ${typeName} structure. Please try refining your description.`);
  }
};

export async function productManagerWritesPRD(description: string, model: ModelName): Promise<PRD> {
    const response = await ai.models.generateContent({
        model: model,
        contents: `The user wants to build an app with this description: "${description}". Please distill this into the required PRD JSON structure.`,
        config: {
            systemInstruction: PM_SYSTEM_PROMPT,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    userStories: { type: Type.ARRAY, items: { type: Type.STRING } },
                    coreFunctionality: { type: Type.ARRAY, items: { type: Type.STRING } },
                }
            }
        }
    });
    return parseJsonResponse<PRD>(response.text, 'PRD');
}


export async function architectCreatesDesign(prd: PRD, model: ModelName): Promise<ArchitectureDesign> {
  const response = await ai.models.generateContent({
    model: model,
    contents: `Here is the PRD: ${JSON.stringify(prd, null, 2)}. Generate the technical design based on it.`,
    config: {
      systemInstruction: ARCHITECT_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          projectName: { type: Type.STRING },
          coreEntities: { type: Type.ARRAY, items: { type: Type.STRING } },
          apiEndpoints: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                method: { type: Type.STRING },
                path: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ['method', 'path', 'description']
            },
          },
          mainUiComponents: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['projectName', 'coreEntities', 'apiEndpoints', 'mainUiComponents']
      },
    },
  });

  return parseJsonResponse<ArchitectureDesign>(response.text, 'ArchitectureDesign');
}

export async function generateDbSchema(design: ArchitectureDesign, model: ModelName): Promise<string> {
  const prompt = `Generate the schema for the following entities: ${design.coreEntities.join(', ')}.`;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: { systemInstruction: DB_ENGINEER_SYSTEM_PROMPT }
  });
  return response.text.replace(/```sql/g, '').replace(/```/g, '').trim();
}

export async function generateBackendCode(design: ArchitectureDesign, schema: string, model: ModelName): Promise<string> {
  const prompt = `Database schema:
---
${schema}
---
API endpoints:
---
${JSON.stringify(design.apiEndpoints, null, 2)}
---
Generate the complete server.js file now.`;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: { systemInstruction: BACKEND_ENGINEER_SYSTEM_PROMPT }
  });
  return response.text.replace(/```javascript/g, '').replace(/```/g, '').trim();
}

export async function generateFrontendApp(design: ArchitectureDesign, model: ModelName): Promise<string> {
  const prompt = `Generate the main App.tsx file.
UI components to orchestrate: ${design.mainUiComponents.join(', ')}
API endpoints to interact with: ${JSON.stringify(design.apiEndpoints, null, 2)}`;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: { systemInstruction: FRONTEND_ENGINEER_SYSTEM_PROMPT }
  });
  return response.text.replace(/```tsx/g, '').replace(/```/g, '').trim();
}

export async function generateFrontendComponent(componentName: string, design: ArchitectureDesign, model: ModelName): Promise<string> {
  const prompt = `Generate the code for the React component named '${componentName}.tsx'.
Application context:
- Entities: ${design.coreEntities.join(', ')}
- API Endpoints: ${JSON.stringify(design.apiEndpoints, null, 2)}`;
  
  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: { systemInstruction: FRONTEND_ENGINEER_SYSTEM_PROMPT }
  });
  return response.text.replace(/```tsx/g, '').replace(/```/g, '').trim();
}

export function generatePackageJson(type: 'frontend' | 'backend', design: ArchitectureDesign): string {
    let pkg = {};
    if (type === 'backend') {
        pkg = {
            name: `${design.projectName}-backend`,
            version: "1.0.0",
            description: "",
            main: "server.js",
            scripts: {
                "start": "node server.js",
                "dev": "nodemon server.js"
            },
            keywords: [],
            author: "DrakoDev AI",
            license: "ISC",
            dependencies: {
                "cors": "^2.8.5",
                "express": "^4.19.2",
                "sqlite3": "^5.1.7"
            },
            devDependencies: {
                "nodemon": "^3.1.0"
            }
        };
    } else { // frontend
        pkg = {
            name: `${design.projectName}-frontend`,
            private: true,
            version: "0.0.0",
            type: "module",
            scripts: {
                "dev": "vite",
                "build": "tsc && vite build",
                "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
                "preview": "vite preview"
            },
            dependencies: {
                "react": "^18.2.0",
                "react-dom": "^18.2.0"
            },
            devDependencies: {
                "@types/react": "^18.2.66",
                "@types/react-dom": "^18.2.22",
                "@typescript-eslint/eslint-plugin": "^7.2.0",
                "@typescript-eslint/parser": "^7.2.0",
                "@vitejs/plugin-react": "^4.2.1",
                "autoprefixer": "^10.4.19",
                "eslint": "^8.57.0",
                "eslint-plugin-react-hooks": "^4.6.0",
                "eslint-plugin-react-refresh": "^0.4.6",
                "postcss": "^8.4.38",
                "tailwindcss": "^3.4.3",
                "typescript": "^5.2.2",
                "vite": "^5.2.0"
            }
        };
    }
    return JSON.stringify(pkg, null, 2);
}