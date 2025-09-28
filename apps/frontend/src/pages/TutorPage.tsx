import React, { useState, useRef, useEffect } from 'react';
import {
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
  SparklesIcon,
  ChartBarIcon,
  TableCellsIcon,
  LightBulbIcon,
  CreditCardIcon,
  BanknotesIcon,
  HomeIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { MarkdownRenderer } from '../components/common/MarkdownRenderer';
import { Modal } from '../components/common/Modal';
import { useSendMessageMutation, useGetSuggestionsQuery } from '../store/api/tutorApi';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  chartData?: any;
  tableData?: any;
  isTyping?: boolean;
}

const CONVERSATION_STARTERS = [
  "What is dollar-cost averaging and how does it work?",
  "How much should I save for retirement?",
  "Explain the difference between stocks and bonds",
  "What is compound interest?",
  "How do I create a diversified portfolio?",
  "What are the tax advantages of a 401(k)?"
];

const FINANCIAL_TOPICS = [
  {
    id: "budgeting",
    name: "Budgeting",
    icon: CreditCardIcon,
    description: "Learn about creating and managing budgets"
  },
  {
    id: "investing",
    name: "Investing",
    icon: ChartBarIcon,
    description: "Understand investment strategies and portfolio management"
  },
  {
    id: "retirement",
    name: "Retirement",
    icon: HomeIcon,
    description: "Plan for your retirement and financial future"
  },
  {
    id: "debt",
    name: "Debt Management",
    icon: ShieldCheckIcon,
    description: "Strategies for managing and reducing debt"
  }
];

const TOPIC_SAMPLE_QUESTIONS = {
  budgeting: [
    "How do I create my first budget?",
    "What's the 50/30/20 budgeting rule?",
    "How can I track my monthly expenses effectively?",
    "What are some common budgeting mistakes to avoid?",
    "How do I budget for irregular income?",
    "What's the difference between needs and wants in budgeting?"
  ],
  investing: [
    "What is dollar-cost averaging and how does it work?",
    "How do I create a diversified investment portfolio?",
    "What's the difference between stocks and bonds?",
    "Should I invest in index funds or individual stocks?",
    "How much should I invest each month?",
    "What are ETFs and how do they work?"
  ],
  retirement: [
    "How much should I save for retirement?",
    "What's the difference between a 401(k) and IRA?",
    "When should I start saving for retirement?",
    "How does compound interest help with retirement savings?",
    "What are the tax advantages of retirement accounts?",
    "How do I calculate my retirement needs?"
  ],
  debt: [
    "What's the debt snowball vs debt avalanche method?",
    "How can I consolidate my credit card debt?",
    "Should I pay off debt or invest first?",
    "How do I negotiate with creditors?",
    "What's a good debt-to-income ratio?",
    "How can I improve my credit score while paying off debt?"
  ]
};

export default function TutorPage() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant' as const,
      content: 'Hello! I\'m your AI financial tutor powered by Grok. I can help you understand investing, retirement planning, personal finance, and more. What would you like to learn about today?',
      timestamp: new Date(),
    }
  ]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // API hooks
  const [sendMessage, { isLoading }] = useSendMessageMutation();
  const { data: suggestions } = useGetSuggestionsQuery();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const handleSendMessage = async () => {
    if (!message.trim() || isLoading) return;
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    const currentMessage = message;
    setMessage('');

    // Add typing indicator
    const typingMessage: Message = {
      id: 'typing',
      role: 'assistant',
      content: 'AI is thinking...',
      timestamp: new Date(),
      isTyping: true
    };
    setMessages(prev => [...prev, typingMessage]);

    try {
      // Call the actual API
      const response = await sendMessage({
        message: currentMessage,
        conversationId: conversationId
      }).unwrap();

      // Update conversation ID if this is the first message
      if (!conversationId && response.conversationId) {
        setConversationId(response.conversationId);
      }

      // Create AI response message
      const aiResponse: Message = {
        id: response.id || (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(response.createdAt || new Date()),
      };

      // Remove typing indicator and add AI response
      setMessages(prev => prev.filter(m => m.id !== 'typing').concat(aiResponse));
    } catch (error) {
      console.error('Failed to send message:', error);
      
      // Remove typing indicator and show error message
      const errorMessage: Message = {
        id: 'error-' + Date.now(),
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your message. Please try again.',
        timestamp: new Date(),
      };
      
      setMessages(prev => prev.filter(m => m.id !== 'typing').concat(errorMessage));
    }
  };

  const handleStarterClick = (starter: string) => {
    setMessage(starter);
  };

  const handleTopicClick = (topicId: string) => {
    setSelectedTopic(topicId);
    setIsTopicModalOpen(true);
  };

  const handleQuestionClick = (question: string) => {
    setMessage(question);
    setIsTopicModalOpen(false);
    setSelectedTopic(null);
  };

  const closeTopicModal = () => {
    setIsTopicModalOpen(false);
    setSelectedTopic(null);
  };

  const renderMessage = (msg: Message) => {
    if (msg.isTyping) {
      return (
        <div className="flex items-center space-x-2 text-primary-500">
          <LoadingSpinner size="sm" />
          <span className="body-sm font-mono">AI is thinking...</span>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <MarkdownRenderer content={msg.content} />
        
        {msg.chartData && (
          <Card variant="elevated" padding="sm">
            <div className="h-32 bg-navy-900 rounded-md flex items-center justify-center">
              <ChartBarIcon className="w-8 h-8 text-primary-500" />
              <span className="ml-2 body-sm text-text-muted">Chart: {msg.chartData.data.datasets[0].label}</span>
            </div>
          </Card>
        )}
        
        {msg.tableData && (
          <Card variant="elevated" padding="sm">
            <div className="overflow-x-auto">
              <table className="w-full body-sm">
                <thead>
                  <tr className="border-b border-border-primary">
                    {msg.tableData.headers.map((header: string, i: number) => (
                      <th key={i} className="text-left py-2 px-3 text-primary-600 font-mono">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {msg.tableData.rows.map((row: string[], i: number) => (
                    <tr key={i} className="border-b border-border-secondary">
                      {row.map((cell, j) => (
                        <td key={j} className="py-2 px-3 text-text-secondary">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    );
  };

  return (
    <div className="h-screen flex">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-border-primary p-4 bg-background-card">
          <div className="flex items-center space-x-3">
            <ChatBubbleLeftRightIcon className="w-8 h-8 text-primary-500" />
            <div>
              <h1 className="heading-lg font-display font-bold text-primary-600">AI Tutor</h1>
              <p className="body-sm text-text-muted">Your personal financial education assistant</p>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-2xl px-4 py-3 rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-primary-500 text-white'
                    : 'bg-background-card border border-border-primary text-text-primary'
                }`}
              >
                {renderMessage(msg)}
                <p className="text-xs opacity-70 mt-2">
                  {msg.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-border-primary p-4 bg-background-card">
          <div className="flex space-x-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask me about investing, retirement, or personal finance..."
              className="flex-1 px-4 py-2 bg-background-secondary border border-border-primary rounded-md text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              disabled={isLoading}
            />
            <Button
              onClick={handleSendMessage}
              variant="primary"
              elevated
              loading={isLoading}
              leftIcon={<PaperAirplaneIcon className="w-4 h-4" />}
            >
              Send
            </Button>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="w-80 border-l border-border-primary p-4 space-y-6 bg-background-secondary">
        {/* Conversation Starters */}
        <div>
          <h3 className="heading-md font-display font-bold text-primary-600 mb-3">
            Quick Start
          </h3>
          <div className="space-y-2">
            {(suggestions?.data || CONVERSATION_STARTERS).slice(0, 4).map((starter: string, index: number) => (
              <button
                key={index}
                onClick={() => handleStarterClick(starter)}
                className="w-full text-left p-3 bg-background-card border border-border-primary rounded-md hover:border-primary-500 transition-smooth body-sm text-text-secondary hover:text-text-primary hover-lift"
              >
                {starter}
              </button>
            ))}
          </div>
        </div>

        {/* Topics */}
        <div>
          <h3 className="heading-md font-display font-bold text-primary-600 mb-3">
            Topics
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {FINANCIAL_TOPICS.map((topic, index) => (
              <Card
                key={index}
                variant="default"
                padding="sm"
                className="card-interactive cursor-pointer hover:border-primary-500 transition-all duration-200"
                onClick={() => handleTopicClick(topic.id)}
              >
                <div className="text-center">
                  <topic.icon className="w-6 h-6 text-primary-500 mx-auto mb-2" />
                  <p className="text-xs text-text-secondary">{topic.name}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Stats */}
        <Card variant="elevated" padding="md" className="glow-primary">
          <h3 className="body-sm font-display font-bold text-primary-600 mb-2">
            Session Stats
          </h3>
          <div className="space-y-2 body-sm">
            <div className="flex justify-between">
              <span className="text-text-muted">Questions Asked:</span>
              <span className="text-text-primary">{Math.max(0, messages.length - 1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Topics Covered:</span>
              <span className="text-text-primary">
                {messages.filter(m => m.chartData || m.tableData).length}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Topic Questions Modal */}
      {selectedTopic && (
        <Modal
          isOpen={isTopicModalOpen}
          onClose={closeTopicModal}
          title={`${FINANCIAL_TOPICS.find(t => t.id === selectedTopic)?.name} Questions`}
          size="lg"
          neon
        >
          <div className="space-y-4">
            <p className="text-gray-300 mb-4">
              {FINANCIAL_TOPICS.find(t => t.id === selectedTopic)?.description}
            </p>
            <p className="text-sm text-gray-400 mb-6">
              Click on any question below to ask the AI tutor:
            </p>
            <div className="grid gap-3">
              {TOPIC_SAMPLE_QUESTIONS[selectedTopic as keyof typeof TOPIC_SAMPLE_QUESTIONS]?.map((question, index) => (
                <button
                  key={index}
                  onClick={() => handleQuestionClick(question)}
                  className="text-left p-4 bg-background-card border border-border-primary rounded-lg hover:border-primary-500 hover:bg-background-secondary transition-all duration-200 group"
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center text-white text-xs font-bold mt-0.5">
                      {index + 1}
                    </div>
                    <p className="text-text-primary group-hover:text-primary-400 transition-colors duration-200">
                      {question}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}