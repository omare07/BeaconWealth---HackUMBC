import { Server, Socket } from 'socket.io';
import { quizArenaService } from '../services/quizArenaService.js';
import { logger } from '../../../shared/utils/logger.js';

export interface SocketUser {
  id: string;
  name: string;
  roomCode?: string;
}

export interface JoinRoomData {
  roomCode: string;
  playerName: string;
}

export interface CreateRoomData {
  playerName: string;
  category?: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  maxPlayers?: number;
  timeLimit?: number;
}

export interface SubmitAnswerData {
  questionId: string;
  answer: string;
  timeSpent: number;
}

export interface StartGameData {
  roomCode: string;
}

export class QuizWebSocketHandler {
  private io: Server;
  private connectedUsers: Map<string, SocketUser> = new Map();
  private roomSockets: Map<string, Set<string>> = new Map(); // roomCode -> Set of socketIds

  constructor(io: Server) {
    this.io = io;
    // Set the Socket.IO instance in the service
    quizArenaService.setSocketIO(io);
    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket: Socket) => {
      logger.info('User connected to Quiz Arena', { socketId: socket.id });

      // Handle user joining
      socket.on('quiz:join-user', (userData: { name: string }) => {
        this.handleUserJoin(socket, userData);
      });

      // Handle room creation
      socket.on('quiz:create-room', (data: CreateRoomData) => {
        this.handleCreateRoom(socket, data);
      });

      // Handle joining room
      socket.on('quiz:join-room', (data: JoinRoomData) => {
        this.handleJoinRoom(socket, data);
      });

      // Handle leaving room
      socket.on('quiz:leave-room', () => {
        this.handleLeaveRoom(socket);
      });

      // Handle starting game
      socket.on('quiz:start-game', (data: StartGameData) => {
        this.handleStartGame(socket, data);
      });

      // Handle answer submission
      socket.on('quiz:submit-answer', (data: SubmitAnswerData) => {
        this.handleSubmitAnswer(socket, data);
      });

      // Handle next question request
      socket.on('quiz:next-question', () => {
        this.handleNextQuestion(socket);
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });
    });
  }

  private handleUserJoin(socket: Socket, userData: { name: string }) {
    try {
      const user: SocketUser = {
        id: socket.id,
        name: userData.name
      };

      this.connectedUsers.set(socket.id, user);
      
      socket.emit('quiz:user-joined', { success: true, user });
      
      logger.info('User joined Quiz Arena', { 
        socketId: socket.id, 
        userName: userData.name 
      });
    } catch (error) {
      logger.error('Error handling user join', { error, socketId: socket.id });
      socket.emit('quiz:error', { message: 'Failed to join' });
    }
  }

  private async handleCreateRoom(socket: Socket, data: CreateRoomData) {
    try {
      const user = this.connectedUsers.get(socket.id);
      if (!user) {
        socket.emit('quiz:error', { message: 'User not found' });
        return;
      }

      const result = await quizArenaService.createRoom(data);
      const roomCode = result.roomCode;

      // Add user to room tracking
      user.roomCode = roomCode;
      this.connectedUsers.set(socket.id, user);

      // Add socket to room
      socket.join(roomCode);
      
      // Track room sockets
      if (!this.roomSockets.has(roomCode)) {
        this.roomSockets.set(roomCode, new Set());
      }
      this.roomSockets.get(roomCode)!.add(socket.id);

      // Get room status and emit to user
      const room = await quizArenaService.getRoomStatus(roomCode);
      
      socket.emit('quiz:room-created', { 
        success: true, 
        roomCode,
        room 
      });

      // Broadcast room update to all clients in room
      this.io.to(roomCode).emit('quiz:room-updated', room);

      logger.info('Room created via WebSocket', { 
        roomCode, 
        hostName: data.playerName,
        socketId: socket.id 
      });
    } catch (error) {
      logger.error('Error creating room via WebSocket', { error, socketId: socket.id });
      socket.emit('quiz:error', { 
        message: error instanceof Error ? error.message : 'Failed to create room' 
      });
    }
  }

  private async handleJoinRoom(socket: Socket, data: JoinRoomData) {
    try {
      const user = this.connectedUsers.get(socket.id);
      if (!user) {
        socket.emit('quiz:error', { message: 'User not found' });
        return;
      }

      const room = await quizArenaService.joinRoom(data.roomCode, {
        playerName: data.playerName
      });

      // Update user room tracking
      user.roomCode = data.roomCode;
      user.name = data.playerName;
      this.connectedUsers.set(socket.id, user);

      // Add socket to room
      socket.join(data.roomCode);
      
      // Track room sockets
      if (!this.roomSockets.has(data.roomCode)) {
        this.roomSockets.set(data.roomCode, new Set());
      }
      this.roomSockets.get(data.roomCode)!.add(socket.id);

      // Emit success to joining user
      socket.emit('quiz:room-joined', { 
        success: true, 
        room 
      });

      // Broadcast player joined to all users in room
      this.io.to(data.roomCode).emit('quiz:player-joined', {
        playerName: data.playerName,
        room
      });

      // Broadcast updated room status
      this.io.to(data.roomCode).emit('quiz:room-updated', room);

      logger.info('Player joined room via WebSocket', { 
        roomCode: data.roomCode, 
        playerName: data.playerName,
        socketId: socket.id 
      });
    } catch (error) {
      logger.error('Error joining room via WebSocket', { error, socketId: socket.id });
      socket.emit('quiz:error', { 
        message: error instanceof Error ? error.message : 'Failed to join room' 
      });
    }
  }

  private async handleLeaveRoom(socket: Socket) {
    try {
      const user = this.connectedUsers.get(socket.id);
      if (!user || !user.roomCode) {
        return;
      }

      const roomCode = user.roomCode;

      // Remove from room tracking
      socket.leave(roomCode);
      const roomSockets = this.roomSockets.get(roomCode);
      if (roomSockets) {
        roomSockets.delete(socket.id);
        if (roomSockets.size === 0) {
          this.roomSockets.delete(roomCode);
        }
      }

      // Update user
      user.roomCode = undefined;
      this.connectedUsers.set(socket.id, user);

      // Broadcast player left to remaining users in room
      this.io.to(roomCode).emit('quiz:player-left', {
        playerName: user.name,
        socketId: socket.id
      });

      // Try to get updated room status and broadcast
      try {
        const room = await quizArenaService.getRoomStatus(roomCode);
        this.io.to(roomCode).emit('quiz:room-updated', room);
      } catch (error) {
        // Room might not exist anymore, that's okay
        logger.info('Room no longer exists after player left', { roomCode });
      }

      socket.emit('quiz:room-left', { success: true });

      logger.info('Player left room via WebSocket', { 
        roomCode, 
        playerName: user.name,
        socketId: socket.id 
      });
    } catch (error) {
      logger.error('Error leaving room via WebSocket', { error, socketId: socket.id });
      socket.emit('quiz:error', { message: 'Failed to leave room' });
    }
  }

  private async handleStartGame(socket: Socket, data: StartGameData) {
    try {
      const user = this.connectedUsers.get(socket.id);
      if (!user) {
        socket.emit('quiz:error', { message: 'User not found' });
        return;
      }

      // Find the host player ID from the room
      const room = await quizArenaService.getRoomStatus(data.roomCode);
      const hostPlayer = room.players.find(p => p.isHost);
      
      if (!hostPlayer) {
        socket.emit('quiz:error', { message: 'Host not found' });
        return;
      }

      const result = await quizArenaService.startGame(data.roomCode, hostPlayer.id);

      // Broadcast game started to all players in room
      this.io.to(data.roomCode).emit('quiz:game-started', {
        question: result.question,
        roomCode: data.roomCode
      });

      // Get updated room status and broadcast
      const updatedRoom = await quizArenaService.getRoomStatus(data.roomCode);
      this.io.to(data.roomCode).emit('quiz:room-updated', updatedRoom);

      logger.info('Game started via WebSocket', { 
        roomCode: data.roomCode,
        hostName: user.name,
        socketId: socket.id 
      });
    } catch (error) {
      logger.error('Error starting game via WebSocket', { error, socketId: socket.id });
      socket.emit('quiz:error', { 
        message: error instanceof Error ? error.message : 'Failed to start game' 
      });
    }
  }

  private async handleSubmitAnswer(socket: Socket, data: SubmitAnswerData) {
    try {
      const user = this.connectedUsers.get(socket.id);
      if (!user || !user.roomCode) {
        socket.emit('quiz:error', { message: 'User not in room' });
        return;
      }

      // Find the player ID from the room
      const room = await quizArenaService.getRoomStatus(user.roomCode);
      const player = room.players.find(p => p.name === user.name);
      
      if (!player) {
        socket.emit('quiz:error', { message: 'Player not found in room' });
        return;
      }

      const result = await quizArenaService.submitAnswer(
        user.roomCode, 
        player.id, 
        data
      );

      // Emit result to the player who submitted
      socket.emit('quiz:answer-result', {
        correct: result.correct,
        score: result.score,
        leaderboard: result.leaderboard
      });

      // Broadcast updated leaderboard to all players
      this.io.to(user.roomCode).emit('quiz:leaderboard-updated', {
        leaderboard: result.leaderboard
      });

      // If game finished or next question available, broadcast to all
      if (result.gameFinished) {
        this.io.to(user.roomCode).emit('quiz:game-finished', {
          leaderboard: result.leaderboard
        });
      } else if (result.nextQuestion) {
        this.io.to(user.roomCode).emit('quiz:next-question', {
          question: result.nextQuestion
        });
      }

      // Broadcast updated room status
      const updatedRoom = await quizArenaService.getRoomStatus(user.roomCode);
      this.io.to(user.roomCode).emit('quiz:room-updated', updatedRoom);

      logger.info('Answer submitted via WebSocket', { 
        roomCode: user.roomCode,
        playerName: user.name,
        correct: result.correct,
        score: result.score,
        socketId: socket.id 
      });
    } catch (error) {
      logger.error('Error submitting answer via WebSocket', { error, socketId: socket.id });
      socket.emit('quiz:error', { 
        message: error instanceof Error ? error.message : 'Failed to submit answer' 
      });
    }
  }

  private async handleNextQuestion(socket: Socket) {
    try {
      const user = this.connectedUsers.get(socket.id);
      if (!user || !user.roomCode) {
        socket.emit('quiz:error', { message: 'User not in room' });
        return;
      }

      // Get current room status
      const room = await quizArenaService.getRoomStatus(user.roomCode);
      
      if (room.status === 'IN_PROGRESS' && room.currentQuestion < room.totalQuestions) {
        const currentQuestion = room.questions[room.currentQuestion];
        
        // Broadcast current question to all players
        this.io.to(user.roomCode).emit('quiz:current-question', {
          question: currentQuestion
        });
      }

      logger.info('Next question requested via WebSocket', { 
        roomCode: user.roomCode,
        playerName: user.name,
        socketId: socket.id 
      });
    } catch (error) {
      logger.error('Error handling next question via WebSocket', { error, socketId: socket.id });
      socket.emit('quiz:error', { message: 'Failed to get next question' });
    }
  }

  private handleDisconnect(socket: Socket) {
    try {
      const user = this.connectedUsers.get(socket.id);
      
      if (user && user.roomCode) {
        // Remove from room tracking
        const roomSockets = this.roomSockets.get(user.roomCode);
        if (roomSockets) {
          roomSockets.delete(socket.id);
          if (roomSockets.size === 0) {
            this.roomSockets.delete(user.roomCode);
          }
        }

        // Broadcast player disconnected to room
        this.io.to(user.roomCode).emit('quiz:player-disconnected', {
          playerName: user.name,
          socketId: socket.id
        });

        logger.info('Player disconnected from Quiz Arena', { 
          roomCode: user.roomCode,
          playerName: user.name,
          socketId: socket.id 
        });
      }

      // Remove from connected users
      this.connectedUsers.delete(socket.id);

      logger.info('User disconnected from Quiz Arena', { socketId: socket.id });
    } catch (error) {
      logger.error('Error handling disconnect', { error, socketId: socket.id });
    }
  }

  // Utility method to get room statistics
  public getRoomStats() {
    return {
      connectedUsers: this.connectedUsers.size,
      activeRooms: this.roomSockets.size,
      roomDetails: Array.from(this.roomSockets.entries()).map(([roomCode, sockets]) => ({
        roomCode,
        playerCount: sockets.size
      }))
    };
  }
}

export let quizWebSocketHandler: QuizWebSocketHandler;

export function setupQuizWebSocket(io: Server) {
  quizWebSocketHandler = new QuizWebSocketHandler(io);
  logger.info('Quiz Arena WebSocket handler initialized');
  return quizWebSocketHandler;
}