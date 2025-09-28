import { supabase, dbHelpers } from '../../../shared/services/database';
import { llmService, ChatMessage } from '../../../shared/services/llmService';
import { AppError, ErrorCode } from '../../../shared/middleware/errorHandler';
import { PaginationDto, PaginationMeta } from '../../../shared/types/api';
import { logger } from '../../../shared/utils/logger';

export interface ChatRequest {
  message: string;
  conversationId?: string;
}

export interface ChatResponse {
  id: string;
  conversationId: string;
  message: string;
  response: string;
  tokens: number;
  createdAt: Date;
}

export interface ConversationSummary {
  id: string;
  title: string;
  topic?: string;
  messageCount: number;
  lastMessageAt?: Date;
  createdAt: Date;
}

export interface ConversationDetail {
  id: string;
  title: string;
  topic?: string;
  messages: {
    id: string;
    role: string;
    content: string;
    tokens?: number;
    createdAt: Date;
  }[];
  createdAt: Date;
}

export class TutorService {
  async sendMessage(userId: string, request: ChatRequest): Promise<ChatResponse> {
    try {
      let conversationId = request.conversationId;
      let conversation;

      // Create or get conversation
      if (conversationId) {
        const { data, error } = await supabase
          .from('tutor_conversations')
          .select('*')
          .eq('id', conversationId)
          .eq('user_id', userId)
          .eq('status', 'ACTIVE')
          .single();

        if (error || !data) {
          throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Conversation not found', 404);
        }
        conversation = data;
      } else {
        // Create new conversation
        const { data, error } = await supabase
          .from('tutor_conversations')
          .insert({
            user_id: userId,
            title: this.generateConversationTitle(request.message),
            topic: this.extractTopic(request.message),
            status: 'ACTIVE',
            message_count: 0,
            total_tokens: 0
          })
          .select()
          .single();

        if (error) throw error;
        conversation = data;
        conversationId = conversation.id;
      }

      // Get conversation history for context
      const { data: previousMessages, error: messagesError } = await supabase
        .from('tutor_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })
        .limit(10);

      if (messagesError) throw messagesError;

      // Prepare messages for LLM
      const chatMessages: ChatMessage[] = (previousMessages || []).map((msg: any) => ({
        role: msg.role.toLowerCase() as 'user' | 'assistant' | 'system',
        content: msg.content
      }));

      // Add current user message
      chatMessages.push({
        role: 'user',
        content: request.message
      });

      // Get AI response
      const aiResponse = await llmService.generateFinancialAdvice(
        request.message,
        { conversationHistory: (previousMessages || []).length > 0 }
      );

      // Save user message
      const { data: userMessage, error: userMessageError } = await supabase
        .from('tutor_messages')
        .insert({
          conversation_id: conversationId,
          role: 'USER',
          content: request.message,
          tokens: request.message.split(' ').length
        })
        .select()
        .single();

      if (userMessageError) throw userMessageError;

      // Save AI response
      const { data: assistantMessage, error: assistantMessageError } = await supabase
        .from('tutor_messages')
        .insert({
          conversation_id: conversationId,
          role: 'ASSISTANT',
          content: aiResponse.content,
          tokens: aiResponse.tokens
        })
        .select()
        .single();

      if (assistantMessageError) throw assistantMessageError;

      // Update conversation stats
      const { error: updateError } = await supabase
        .from('tutor_conversations')
        .update({
          message_count: (conversation.message_count || 0) + 2,
          total_tokens: (conversation.total_tokens || 0) + aiResponse.tokens + request.message.split(' ').length,
          last_message_at: new Date().toISOString()
        })
        .eq('id', conversationId);

      if (updateError) throw updateError;

      logger.info('Chat message processed', {
        userId,
        conversationId,
        tokens: aiResponse.tokens
      });

      return {
        id: assistantMessage.id,
        conversationId: conversationId!,
        message: request.message,
        response: aiResponse.content,
        tokens: aiResponse.tokens,
        createdAt: new Date(assistantMessage.created_at)
      };
    } catch (error) {
      logger.error('Send message failed', { error, userId, request });
      throw error;
    }
  }

  async getConversations(userId: string, pagination: PaginationDto): Promise<{
    conversations: ConversationSummary[];
    meta: PaginationMeta;
  }> {
    try {
      const { page = 1, limit = 20 } = pagination;
      const offset = (page - 1) * limit;

      // Get conversations with count
      const { data: conversations, error: conversationsError } = await supabase
        .from('tutor_conversations')
        .select('id, title, topic, message_count, last_message_at, created_at')
        .eq('user_id', userId)
        .eq('status', 'ACTIVE')
        .order('last_message_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (conversationsError) throw conversationsError;

      // Get total count
      const { count, error: countError } = await supabase
        .from('tutor_conversations')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', 'ACTIVE');

      if (countError) throw countError;

      const total = count || 0;
      const totalPages = Math.ceil(total / limit);

      return {
        conversations: (conversations || []).map(conv => ({
          id: conv.id,
          title: conv.title,
          topic: conv.topic,
          messageCount: conv.message_count,
          lastMessageAt: conv.last_message_at ? new Date(conv.last_message_at) : undefined,
          createdAt: new Date(conv.created_at)
        })),
        meta: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      };
    } catch (error) {
      logger.error('Get conversations failed', { error, userId });
      throw error;
    }
  }

  async getConversation(userId: string, conversationId: string): Promise<ConversationDetail> {
    try {
      // Get conversation
      const { data: conversation, error: conversationError } = await supabase
        .from('tutor_conversations')
        .select('*')
        .eq('id', conversationId)
        .eq('user_id', userId)
        .eq('status', 'ACTIVE')
        .single();

      if (conversationError || !conversation) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Conversation not found', 404);
      }

      // Get messages
      const { data: messages, error: messagesError } = await supabase
        .from('tutor_messages')
        .select('id, role, content, tokens, created_at')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (messagesError) throw messagesError;

      return {
        id: conversation.id,
        title: conversation.title || 'Untitled Conversation',
        topic: conversation.topic || undefined,
        messages: (messages || []).map(msg => ({
          id: msg.id,
          role: msg.role,
          content: msg.content,
          tokens: msg.tokens,
          createdAt: new Date(msg.created_at)
        })),
        createdAt: new Date(conversation.created_at)
      };
    } catch (error) {
      logger.error('Get conversation failed', { error, userId, conversationId });
      throw error;
    }
  }

  async deleteConversation(userId: string, conversationId: string): Promise<void> {
    try {
      const { data: conversation, error: findError } = await supabase
        .from('tutor_conversations')
        .select('*')
        .eq('id', conversationId)
        .eq('user_id', userId)
        .single();

      if (findError || !conversation) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Conversation not found', 404);
      }

      const { error: updateError } = await supabase
        .from('tutor_conversations')
        .update({ status: 'DELETED' })
        .eq('id', conversationId);

      if (updateError) throw updateError;

      logger.info('Conversation deleted', { userId, conversationId });
    } catch (error) {
      logger.error('Delete conversation failed', { error, userId, conversationId });
      throw error;
    }
  }

  async clearConversation(userId: string, conversationId: string): Promise<void> {
    try {
      const { data: conversation, error: findError } = await supabase
        .from('tutor_conversations')
        .select('*')
        .eq('id', conversationId)
        .eq('user_id', userId)
        .eq('status', 'ACTIVE')
        .single();

      if (findError || !conversation) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Conversation not found', 404);
      }

      // Delete all messages
      const { error: deleteMessagesError } = await supabase
        .from('tutor_messages')
        .delete()
        .eq('conversation_id', conversationId);

      if (deleteMessagesError) throw deleteMessagesError;

      // Reset conversation stats
      const { error: updateError } = await supabase
        .from('tutor_conversations')
        .update({
          message_count: 0,
          total_tokens: 0,
          last_message_at: null
        })
        .eq('id', conversationId);

      if (updateError) throw updateError;

      logger.info('Conversation cleared', { userId, conversationId });
    } catch (error) {
      logger.error('Clear conversation failed', { error, userId, conversationId });
      throw error;
    }
  }

  async getSuggestions(): Promise<string[]> {
    return [
      "How should I start investing with a small budget?",
      "What's the difference between a 401(k) and an IRA?",
      "How do I create an emergency fund?",
      "What are the basics of stock market investing?",
      "How can I improve my credit score?",
      "What should I know about compound interest?",
      "How do I plan for retirement in my 20s?",
      "What are the different types of investment accounts?",
      "How do I diversify my investment portfolio?",
      "What are some common financial mistakes to avoid?"
    ];
  }

  async getTopics(): Promise<string[]> {
    return [
      "Investing Basics",
      "Retirement Planning",
      "Budgeting & Saving",
      "Credit & Debt",
      "Insurance",
      "Tax Planning",
      "Real Estate",
      "Emergency Planning",
      "Financial Goals",
      "Market Analysis"
    ];
  }

  async submitFeedback(userId: string, messageId: string, rating: number, comment?: string): Promise<void> {
    try {
      // First verify the message belongs to the user by joining with conversation
      const { data: message, error: findError } = await supabase
        .from('tutor_messages')
        .select(`
          id,
          conversation_id,
          tutor_conversations!inner (
            user_id
          )
        `)
        .eq('id', messageId)
        .single();

      if (findError || !message || (message.tutor_conversations as any).user_id !== userId) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Message not found', 404);
      }

      const { error: updateError } = await supabase
        .from('tutor_messages')
        .update({
          feedback_rating: rating,
          feedback_comment: comment
        })
        .eq('id', messageId);

      if (updateError) throw updateError;

      logger.info('Feedback submitted', { userId, messageId, rating });
    } catch (error) {
      logger.error('Submit feedback failed', { error, userId, messageId });
      throw error;
    }
  }

  private generateConversationTitle(message: string): string {
    const words = message.split(' ').slice(0, 6);
    return words.join(' ') + (message.split(' ').length > 6 ? '...' : '');
  }

  private extractTopic(message: string): string | null {
    const topics = {
      'invest': 'Investing Basics',
      'retirement': 'Retirement Planning',
      '401k': 'Retirement Planning',
      'ira': 'Retirement Planning',
      'budget': 'Budgeting & Saving',
      'save': 'Budgeting & Saving',
      'credit': 'Credit & Debt',
      'debt': 'Credit & Debt',
      'loan': 'Credit & Debt',
      'insurance': 'Insurance',
      'tax': 'Tax Planning',
      'house': 'Real Estate',
      'mortgage': 'Real Estate',
      'emergency': 'Emergency Planning'
    };

    const lowerMessage = message.toLowerCase();
    for (const [keyword, topic] of Object.entries(topics)) {
      if (lowerMessage.includes(keyword)) {
        return topic;
      }
    }

    return null;
  }
}

export const tutorService = new TutorService();