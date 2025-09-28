import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant' | 'system';
  timestamp: Date;
  isTyping?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

interface TutorState {
  conversations: Conversation[];
  activeConversationId: string | null;
  isLoading: boolean;
  isTyping: boolean;
  error: string | null;
  preferences: {
    theme: 'beginner' | 'intermediate' | 'advanced';
    topics: string[];
    language: string;
  };
  quickPrompts: string[];
  learningProgress: {
    completedTopics: string[];
    currentLevel: number;
    totalXP: number;
  };
}

const initialState: TutorState = {
  conversations: [],
  activeConversationId: null,
  isLoading: false,
  isTyping: false,
  error: null,
  preferences: {
    theme: 'beginner',
    topics: ['stocks', 'bonds', 'retirement', 'investing'],
    language: 'en',
  },
  quickPrompts: [
    'Explain compound interest',
    'What is diversification?',
    'How do I start investing?',
    'What are ETFs?',
    'Explain risk vs return',
  ],
  learningProgress: {
    completedTopics: [],
    currentLevel: 1,
    totalXP: 0,
  },
};

const tutorSlice = createSlice({
  name: 'tutor',
  initialState,
  reducers: {
    // Conversation management
    createConversation: (state, action: PayloadAction<{ title: string }>) => {
      const newConversation: Conversation = {
        id: Date.now().toString(),
        title: action.payload.title,
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      state.conversations.unshift(newConversation);
      state.activeConversationId = newConversation.id;
    },
    
    setActiveConversation: (state, action: PayloadAction<string>) => {
      state.activeConversationId = action.payload;
    },
    
    deleteConversation: (state, action: PayloadAction<string>) => {
      state.conversations = state.conversations.filter(
        conv => conv.id !== action.payload
      );
      if (state.activeConversationId === action.payload) {
        state.activeConversationId = state.conversations[0]?.id || null;
      }
    },
    
    updateConversationTitle: (state, action: PayloadAction<{ id: string; title: string }>) => {
      const conversation = state.conversations.find(conv => conv.id === action.payload.id);
      if (conversation) {
        conversation.title = action.payload.title;
        conversation.updatedAt = new Date();
      }
    },
    
    // Message management
    addMessage: (state, action: PayloadAction<{ conversationId: string; message: Omit<Message, 'id'> }>) => {
      const conversation = state.conversations.find(conv => conv.id === action.payload.conversationId);
      if (conversation) {
        const newMessage: Message = {
          ...action.payload.message,
          id: Date.now().toString(),
        };
        conversation.messages.push(newMessage);
        conversation.updatedAt = new Date();
      }
    },
    
    updateMessage: (state, action: PayloadAction<{ conversationId: string; messageId: string; content: string }>) => {
      const conversation = state.conversations.find(conv => conv.id === action.payload.conversationId);
      if (conversation) {
        const message = conversation.messages.find(msg => msg.id === action.payload.messageId);
        if (message) {
          message.content = action.payload.content;
          conversation.updatedAt = new Date();
        }
      }
    },
    
    deleteMessage: (state, action: PayloadAction<{ conversationId: string; messageId: string }>) => {
      const conversation = state.conversations.find(conv => conv.id === action.payload.conversationId);
      if (conversation) {
        conversation.messages = conversation.messages.filter(
          msg => msg.id !== action.payload.messageId
        );
        conversation.updatedAt = new Date();
      }
    },
    
    // UI state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    setTyping: (state, action: PayloadAction<boolean>) => {
      state.isTyping = action.payload;
    },
    
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    clearError: (state) => {
      state.error = null;
    },
    
    // Preferences
    updatePreferences: (state, action: PayloadAction<Partial<TutorState['preferences']>>) => {
      state.preferences = { ...state.preferences, ...action.payload };
    },
    
    addQuickPrompt: (state, action: PayloadAction<string>) => {
      if (!state.quickPrompts.includes(action.payload)) {
        state.quickPrompts.push(action.payload);
      }
    },
    
    removeQuickPrompt: (state, action: PayloadAction<string>) => {
      state.quickPrompts = state.quickPrompts.filter(prompt => prompt !== action.payload);
    },
    
    // Learning progress
    updateLearningProgress: (state, action: PayloadAction<Partial<TutorState['learningProgress']>>) => {
      state.learningProgress = { ...state.learningProgress, ...action.payload };
    },
    
    addCompletedTopic: (state, action: PayloadAction<string>) => {
      if (!state.learningProgress.completedTopics.includes(action.payload)) {
        state.learningProgress.completedTopics.push(action.payload);
        state.learningProgress.totalXP += 10;
        
        // Level up logic
        const newLevel = Math.floor(state.learningProgress.totalXP / 100) + 1;
        if (newLevel > state.learningProgress.currentLevel) {
          state.learningProgress.currentLevel = newLevel;
        }
      }
    },
    
    // Clear all data
    clearAllConversations: (state) => {
      state.conversations = [];
      state.activeConversationId = null;
    },
    
    resetTutorState: () => initialState,
  },
});

export const {
  createConversation,
  setActiveConversation,
  deleteConversation,
  updateConversationTitle,
  addMessage,
  updateMessage,
  deleteMessage,
  setLoading,
  setTyping,
  setError,
  clearError,
  updatePreferences,
  addQuickPrompt,
  removeQuickPrompt,
  updateLearningProgress,
  addCompletedTopic,
  clearAllConversations,
  resetTutorState,
} = tutorSlice.actions;

export default tutorSlice.reducer;