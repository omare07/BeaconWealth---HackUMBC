import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CodeFile {
  id: string;
  name: string;
  content: string;
  language: 'javascript' | 'python' | 'typescript';
  isModified: boolean;
  lastModified: Date;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  files: CodeFile[];
  mainFile: string; // file ID
  createdAt: Date;
  updatedAt: Date;
  isTemplate?: boolean;
  category?: string;
  tags?: string[];
  isPublic?: boolean;
}

export interface ExecutionResult {
  id: string;
  projectId: string;
  output: string;
  errors: string[];
  warnings: string[];
  executionTime: number;
  timestamp: Date;
  success: boolean;
  charts?: {
    type: 'line' | 'bar' | 'pie' | 'scatter';
    data: any;
    title: string;
  }[];
  tables?: {
    title: string;
    headers: string[];
    rows: any[][];
  }[];
}

export interface Template {
  id: string;
  name: string;
  description: string;
  category: 'portfolio-analysis' | 'risk-modeling' | 'backtesting' | 'technical-analysis' | 'custom';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  files: Omit<CodeFile, 'id' | 'isModified' | 'lastModified'>[];
  tags: string[];
  author: string;
  downloads: number;
  rating: number;
  createdAt: Date;
  preview?: string;
}

interface PortfolioLabState {
  // Projects
  projects: Project[];
  activeProjectId: string | null;
  isLoadingProjects: boolean;
  projectError: string | null;
  
  // Code editor
  activeFileId: string | null;
  openFiles: string[]; // file IDs
  editorSettings: {
    theme: 'vs-dark' | 'vs-light' | 'hc-black';
    fontSize: number;
    wordWrap: boolean;
    minimap: boolean;
    lineNumbers: boolean;
    autoSave: boolean;
    autoSaveDelay: number;
  };
  
  // Execution
  executionResults: ExecutionResult[];
  isExecuting: boolean;
  executionError: string | null;
  
  // Templates
  templates: Template[];
  isLoadingTemplates: boolean;
  templateError: string | null;
  selectedTemplateCategory: Template['category'] | 'all';
  
  // File explorer
  fileExplorerExpanded: { [projectId: string]: boolean };
  
  // Output panel
  outputPanelTab: 'console' | 'charts' | 'tables' | 'results';
  consoleHistory: string[];
  
  // Market data integration
  availableDatasets: {
    id: string;
    name: string;
    description: string;
    symbols: string[];
    dateRange: {
      start: Date;
      end: Date;
    };
    fields: string[];
  }[];
  
  // Collaboration (future feature)
  sharedProjects: string[]; // project IDs
  collaborators: {
    [projectId: string]: {
      userId: string;
      username: string;
      role: 'owner' | 'editor' | 'viewer';
    }[];
  };
  
  // UI state
  layout: {
    editorWidth: number;
    outputHeight: number;
    sidebarWidth: number;
    showFileExplorer: boolean;
    showOutputPanel: boolean;
    showTemplateLibrary: boolean;
  };
  
  // Preferences
  preferences: {
    defaultLanguage: 'javascript' | 'python' | 'typescript';
    autoRunOnSave: boolean;
    showLineNumbers: boolean;
    enableLinting: boolean;
    enableAutoComplete: boolean;
    saveToCloud: boolean;
  };
  
  // Demo mode
  demoMode: boolean;
  demoProjects: Project[];
}

const defaultEditorSettings = {
  theme: 'vs-dark' as const,
  fontSize: 14,
  wordWrap: true,
  minimap: true,
  lineNumbers: true,
  autoSave: true,
  autoSaveDelay: 1000,
};

const defaultLayout = {
  editorWidth: 60,
  outputHeight: 30,
  sidebarWidth: 20,
  showFileExplorer: true,
  showOutputPanel: true,
  showTemplateLibrary: false,
};

const initialState: PortfolioLabState = {
  projects: [],
  activeProjectId: null,
  isLoadingProjects: false,
  projectError: null,
  
  activeFileId: null,
  openFiles: [],
  editorSettings: defaultEditorSettings,
  
  executionResults: [],
  isExecuting: false,
  executionError: null,
  
  templates: [],
  isLoadingTemplates: false,
  templateError: null,
  selectedTemplateCategory: 'all',
  
  fileExplorerExpanded: {},
  
  outputPanelTab: 'console',
  consoleHistory: [],
  
  availableDatasets: [],
  
  sharedProjects: [],
  collaborators: {},
  
  layout: defaultLayout,
  
  preferences: {
    defaultLanguage: 'javascript',
    autoRunOnSave: false,
    showLineNumbers: true,
    enableLinting: true,
    enableAutoComplete: true,
    saveToCloud: true,
  },
  
  demoMode: false,
  demoProjects: [],
};

const portfolioLabSlice = createSlice({
  name: 'portfolioLab',
  initialState,
  reducers: {
    // Project management
    setProjects: (state, action: PayloadAction<Project[]>) => {
      state.projects = action.payload;
      state.isLoadingProjects = false;
      state.projectError = null;
    },
    
    addProject: (state, action: PayloadAction<Project>) => {
      state.projects.push(action.payload);
    },
    
    updateProject: (state, action: PayloadAction<{ id: string; updates: Partial<Project> }>) => {
      const project = state.projects.find(p => p.id === action.payload.id);
      if (project) {
        Object.assign(project, action.payload.updates);
        project.updatedAt = new Date();
      }
    },
    
    deleteProject: (state, action: PayloadAction<string>) => {
      state.projects = state.projects.filter(p => p.id !== action.payload);
      if (state.activeProjectId === action.payload) {
        state.activeProjectId = null;
        state.activeFileId = null;
        state.openFiles = [];
      }
    },
    
    setActiveProject: (state, action: PayloadAction<string | null>) => {
      state.activeProjectId = action.payload;
      if (!action.payload) {
        state.activeFileId = null;
        state.openFiles = [];
      }
    },
    
    setLoadingProjects: (state, action: PayloadAction<boolean>) => {
      state.isLoadingProjects = action.payload;
    },
    
    setProjectError: (state, action: PayloadAction<string | null>) => {
      state.projectError = action.payload;
      state.isLoadingProjects = false;
    },
    
    // File management
    addFile: (state, action: PayloadAction<{ projectId: string; file: CodeFile }>) => {
      const project = state.projects.find(p => p.id === action.payload.projectId);
      if (project) {
        project.files.push(action.payload.file);
        project.updatedAt = new Date();
      }
    },
    
    updateFile: (state, action: PayloadAction<{ projectId: string; fileId: string; updates: Partial<CodeFile> }>) => {
      const project = state.projects.find(p => p.id === action.payload.projectId);
      if (project) {
        const file = project.files.find(f => f.id === action.payload.fileId);
        if (file) {
          Object.assign(file, action.payload.updates);
          file.lastModified = new Date();
          file.isModified = true;
          project.updatedAt = new Date();
        }
      }
    },
    
    deleteFile: (state, action: PayloadAction<{ projectId: string; fileId: string }>) => {
      const project = state.projects.find(p => p.id === action.payload.projectId);
      if (project) {
        project.files = project.files.filter(f => f.id !== action.payload.fileId);
        project.updatedAt = new Date();
        
        // Update UI state
        state.openFiles = state.openFiles.filter(id => id !== action.payload.fileId);
        if (state.activeFileId === action.payload.fileId) {
          state.activeFileId = state.openFiles[0] || null;
        }
      }
    },
    
    setActiveFile: (state, action: PayloadAction<string | null>) => {
      state.activeFileId = action.payload;
    },
    
    openFile: (state, action: PayloadAction<string>) => {
      if (!state.openFiles.includes(action.payload)) {
        state.openFiles.push(action.payload);
      }
      state.activeFileId = action.payload;
    },
    
    closeFile: (state, action: PayloadAction<string>) => {
      state.openFiles = state.openFiles.filter(id => id !== action.payload);
      if (state.activeFileId === action.payload) {
        state.activeFileId = state.openFiles[0] || null;
      }
    },
    
    markFileSaved: (state, action: PayloadAction<{ projectId: string; fileId: string }>) => {
      const project = state.projects.find(p => p.id === action.payload.projectId);
      if (project) {
        const file = project.files.find(f => f.id === action.payload.fileId);
        if (file) {
          file.isModified = false;
        }
      }
    },
    
    // Editor settings
    updateEditorSettings: (state, action: PayloadAction<Partial<PortfolioLabState['editorSettings']>>) => {
      state.editorSettings = { ...state.editorSettings, ...action.payload };
    },
    
    // Execution management
    setExecuting: (state, action: PayloadAction<boolean>) => {
      state.isExecuting = action.payload;
      if (action.payload) {
        state.executionError = null;
      }
    },
    
    addExecutionResult: (state, action: PayloadAction<ExecutionResult>) => {
      state.executionResults.unshift(action.payload);
      // Keep only last 50 results
      if (state.executionResults.length > 50) {
        state.executionResults = state.executionResults.slice(0, 50);
      }
      state.isExecuting = false;
      state.executionError = null;
    },
    
    setExecutionError: (state, action: PayloadAction<string>) => {
      state.executionError = action.payload;
      state.isExecuting = false;
    },
    
    clearExecutionResults: (state) => {
      state.executionResults = [];
    },
    
    // Template management
    setTemplates: (state, action: PayloadAction<Template[]>) => {
      state.templates = action.payload;
      state.isLoadingTemplates = false;
      state.templateError = null;
    },
    
    setLoadingTemplates: (state, action: PayloadAction<boolean>) => {
      state.isLoadingTemplates = action.payload;
    },
    
    setTemplateError: (state, action: PayloadAction<string | null>) => {
      state.templateError = action.payload;
      state.isLoadingTemplates = false;
    },
    
    setSelectedTemplateCategory: (state, action: PayloadAction<Template['category'] | 'all'>) => {
      state.selectedTemplateCategory = action.payload;
    },
    
    // File explorer
    toggleFileExplorer: (state, action: PayloadAction<string>) => {
      state.fileExplorerExpanded[action.payload] = !state.fileExplorerExpanded[action.payload];
    },
    
    // Output panel
    setOutputPanelTab: (state, action: PayloadAction<PortfolioLabState['outputPanelTab']>) => {
      state.outputPanelTab = action.payload;
    },
    
    addToConsoleHistory: (state, action: PayloadAction<string>) => {
      state.consoleHistory.push(action.payload);
      // Keep only last 100 entries
      if (state.consoleHistory.length > 100) {
        state.consoleHistory = state.consoleHistory.slice(-100);
      }
    },
    
    clearConsoleHistory: (state) => {
      state.consoleHistory = [];
    },
    
    // Market data
    setAvailableDatasets: (state, action: PayloadAction<PortfolioLabState['availableDatasets']>) => {
      state.availableDatasets = action.payload;
    },
    
    // Layout management
    updateLayout: (state, action: PayloadAction<Partial<PortfolioLabState['layout']>>) => {
      state.layout = { ...state.layout, ...action.payload };
    },
    
    resetLayout: (state) => {
      state.layout = defaultLayout;
    },
    
    // Preferences
    updatePreferences: (state, action: PayloadAction<Partial<PortfolioLabState['preferences']>>) => {
      state.preferences = { ...state.preferences, ...action.payload };
    },
    
    // Demo mode
    setDemoMode: (state, action: PayloadAction<boolean>) => {
      state.demoMode = action.payload;
    },
    
    setDemoProjects: (state, action: PayloadAction<Project[]>) => {
      state.demoProjects = action.payload;
    },
    
    // Collaboration
    setSharedProjects: (state, action: PayloadAction<string[]>) => {
      state.sharedProjects = action.payload;
    },
    
    updateCollaborators: (state, action: PayloadAction<{ projectId: string; collaborators: PortfolioLabState['collaborators'][string] }>) => {
      state.collaborators[action.payload.projectId] = action.payload.collaborators;
    },
    
    // Bulk operations
    importProject: (state, action: PayloadAction<Project>) => {
      const existingIndex = state.projects.findIndex(p => p.id === action.payload.id);
      if (existingIndex >= 0) {
        state.projects[existingIndex] = action.payload;
      } else {
        state.projects.push(action.payload);
      }
    },
    
    duplicateProject: (state, action: PayloadAction<string>) => {
      const originalProject = state.projects.find(p => p.id === action.payload);
      if (originalProject) {
        const duplicatedProject: Project = {
          ...originalProject,
          id: Date.now().toString(),
          name: `${originalProject.name} (Copy)`,
          files: originalProject.files.map(file => ({
            ...file,
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            isModified: false,
          })),
          createdAt: new Date(),
          updatedAt: new Date(),
          isTemplate: false,
        };
        state.projects.push(duplicatedProject);
      }
    },
    
    // Quick actions
    createProjectFromTemplate: (state, action: PayloadAction<{ templateId: string; projectName: string }>) => {
      const template = state.templates.find(t => t.id === action.payload.templateId);
      if (template) {
        const newProject: Project = {
          id: Date.now().toString(),
          name: action.payload.projectName,
          description: `Created from template: ${template.name}`,
          files: template.files.map((file, index) => ({
            id: `${Date.now()}-${index}`,
            ...file,
            isModified: false,
            lastModified: new Date(),
          })),
          mainFile: `${Date.now()}-0`, // First file as main
          createdAt: new Date(),
          updatedAt: new Date(),
          category: template.category,
          tags: [...template.tags],
        };
        state.projects.push(newProject);
        state.activeProjectId = newProject.id;
        state.activeFileId = newProject.mainFile;
        state.openFiles = [newProject.mainFile];
      }
    },
    
    // Reset state
    resetPortfolioLabState: () => initialState,
  },
});

export const {
  setProjects,
  addProject,
  updateProject,
  deleteProject,
  setActiveProject,
  setLoadingProjects,
  setProjectError,
  addFile,
  updateFile,
  deleteFile,
  setActiveFile,
  openFile,
  closeFile,
  markFileSaved,
  updateEditorSettings,
  setExecuting,
  addExecutionResult,
  setExecutionError,
  clearExecutionResults,
  setTemplates,
  setLoadingTemplates,
  setTemplateError,
  setSelectedTemplateCategory,
  toggleFileExplorer,
  setOutputPanelTab,
  addToConsoleHistory,
  clearConsoleHistory,
  setAvailableDatasets,
  updateLayout,
  resetLayout,
  updatePreferences,
  setDemoMode,
  setDemoProjects,
  setSharedProjects,
  updateCollaborators,
  importProject,
  duplicateProject,
  createProjectFromTemplate,
  resetPortfolioLabState,
} = portfolioLabSlice.actions;

export default portfolioLabSlice.reducer;