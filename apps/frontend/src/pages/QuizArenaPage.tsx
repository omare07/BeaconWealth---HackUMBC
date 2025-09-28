import React, { useState, useEffect } from 'react';
import {
  TrophyIcon,
  PlusIcon,
  UserGroupIcon,
  ClockIcon,
  CheckCircleIcon,
  XMarkIcon,
  SparklesIcon,
  PlayIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Card, StatCard } from '../components/common/Card';
import { Modal } from '../components/common/Modal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { quizArenaDemoService } from '../services/quizArenaDemo';
import {
  setCurrentPlayer,
  setGameState,
  selectAnswer,
  submitAnswer,
  addChatMessage
} from '../store/slices/quizArenaSlice';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
}

interface Player {
  id: string;
  name: string;
  score: number;
  avatar: string;
  isReady: boolean;
}

interface QuizRoom {
  id: string;
  code: string;
  name: string;
  players: Player[];
  currentQuestion: number;
  totalQuestions: number;
  status: 'waiting' | 'playing' | 'finished';
  timeLeft: number;
}

const SAMPLE_QUESTIONS: QuizQuestion[] = [
  {
    id: '1',
    question: 'What does P/E ratio stand for in stock analysis?',
    options: ['Price to Earnings', 'Profit to Equity', 'Price to Equity', 'Profit to Earnings'],
    correctAnswer: 0,
    explanation: 'P/E ratio stands for Price-to-Earnings ratio, which compares a company\'s stock price to its earnings per share.',
    difficulty: 'easy',
    category: 'Stock Analysis'
  },
  {
    id: '2',
    question: 'What is the recommended emergency fund size?',
    options: ['1-2 months expenses', '3-6 months expenses', '6-12 months expenses', '1-2 years expenses'],
    correctAnswer: 1,
    explanation: 'Financial experts typically recommend having 3-6 months of living expenses saved in an emergency fund.',
    difficulty: 'easy',
    category: 'Personal Finance'
  },
  {
    id: '3',
    question: 'What is dollar-cost averaging?',
    options: [
      'Buying stocks at the lowest price',
      'Investing a fixed amount regularly regardless of price',
      'Averaging the cost of multiple stocks',
      'Calculating the average stock price'
    ],
    correctAnswer: 1,
    explanation: 'Dollar-cost averaging is an investment strategy where you invest a fixed amount of money at regular intervals, regardless of market conditions.',
    difficulty: 'medium',
    category: 'Investment Strategy'
  }
];

export default function QuizArenaPage() {
  const dispatch = useAppDispatch();
  const {
    currentRoom,
    gameState,
    selectedAnswer: reduxSelectedAnswer,
    hasAnswered,
    questionStartTime,
    chatMessages,
    currentPlayer
  } = useAppSelector((state) => state.quizArena);

  // Local state
  const [playerName, setPlayerName] = useState('');
  const [showExplanation, setShowExplanation] = useState(false);
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [demoMode] = useState(true); // Always in demo mode

  // Demo mode - no WebSocket initialization needed
  useEffect(() => {
    // Add welcome message for demo mode
    dispatch(addChatMessage({
      id: Date.now().toString(),
      playerId: 'system',
      username: 'Demo System',
      message: 'Welcome to Quiz Arena Demo! No internet connection required.',
      timestamp: new Date(),
      type: 'system'
    }));
  }, [dispatch]);

  // Sync timer with room's timeRemaining
  useEffect(() => {
    if (currentRoom && gameState === 'question') {
      setTimeLeft(currentRoom.timeRemaining);
    }
  }, [currentRoom?.timeRemaining, gameState]);

  // Reset timer when new question starts
  useEffect(() => {
    if (gameState === 'question' && currentRoom?.currentQuestion) {
      setTimeLeft(30); // Reset to 30 seconds for each question
    }
  }, [gameState, currentRoom?.currentQuestion?.id]);

  const createDemoRoom = async () => {
    if (!playerName.trim()) return;
    
    setIsCreatingRoom(true);
    
    try {
      await quizArenaDemoService.createDemoRoom(playerName);
    } catch (error) {
      console.error('Failed to create demo room:', error);
    } finally {
      setIsCreatingRoom(false);
    }
  };

  const startDemoGame = async () => {
    if (!currentRoom) return;
    
    try {
      await quizArenaDemoService.startDemoGame();
    } catch (error) {
      console.error('Failed to start demo game:', error);
    }
  };

  const handleSelectAnswer = (answerIndex: number) => {
    if (hasAnswered || gameState !== 'question') return;
    
    dispatch(selectAnswer(answerIndex));
  };

  const handleSubmitAnswer = async (answerIndex: number) => {
    if (hasAnswered || !currentRoom?.currentQuestion) return;
    
    try {
      await quizArenaDemoService.submitDemoAnswer(answerIndex);
      setShowExplanation(true);

      // Hide explanation after 3 seconds
      setTimeout(() => {
        setShowExplanation(false);
      }, 3000);
    } catch (error) {
      console.error('Failed to submit answer:', error);
    }
  };

  const leaveDemoRoom = () => {
    try {
      quizArenaDemoService.leaveDemoRoom();
    } catch (error) {
      console.error('Failed to leave room:', error);
    }
  };

  // Menu Screen
  if (gameState === 'lobby') {
    return (
      <div className="h-screen flex items-center justify-center p-6">
        <div className="text-center space-y-8 max-w-md">
          <div className="space-y-4">
            <TrophyIcon className="w-20 h-20 text-primary-500 mx-auto" />
            <h1 className="display-lg font-display font-bold text-primary-600">Quiz Arena Demo</h1>
            <p className="body-lg text-text-secondary">Test your financial knowledge against AI bots</p>
            
            {/* Demo Mode Status */}
            <div className="flex items-center justify-center space-x-2">
              <PlayIcon className="w-4 h-4 text-success-500" />
              <span className="body-sm text-success-500">Demo Mode - No Internet Required</span>
            </div>
          </div>
          
          <div className="space-y-4">
            <Input
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
            />
            
            <Button
              variant="primary"
              fullWidth
              elevated
              onClick={createDemoRoom}
              leftIcon={<PlayIcon className="w-4 h-4" />}
              disabled={!playerName.trim()}
              loading={isCreatingRoom}
            >
              Start Demo Quiz
            </Button>
          </div>
          
          {/* Demo Features */}
          <div className="grid grid-cols-3 gap-4 pt-6">
            <div className="card-elevated p-4 hover-lift">
              <p className="body-sm text-text-muted font-mono">Questions</p>
              <p className="financial-md text-text-primary">10</p>
            </div>
            <div className="card-elevated p-4 hover-lift">
              <p className="body-sm text-text-muted font-mono">AI Bots</p>
              <p className="financial-md text-text-primary">3</p>
            </div>
            <div className="card-elevated p-4 hover-lift">
              <p className="body-sm text-text-muted font-mono">Mode</p>
              <p className="financial-md text-text-primary">Demo</p>
            </div>
          </div>
          
          {/* Demo Info */}
          <div className="mt-6 p-4 bg-navy-900 rounded-md border border-border-secondary">
            <h4 className="body-sm font-mono text-success-500 mb-2">Demo Features:</h4>
            <ul className="text-xs text-text-muted space-y-1 text-left">
              <li>• Play against intelligent AI bots</li>
              <li>• Financial literacy questions</li>
              <li>• Real-time scoring and leaderboard</li>
              <li>• No internet connection required</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Lobby Screen
  if (gameState === 'waiting' && currentRoom) {
    return (
      <div className="h-screen flex flex-col">
        {/* Header */}
        <div className="border-b border-border-primary p-4 bg-background-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <TrophyIcon className="w-8 h-8 text-primary-500" />
              <div>
                <h1 className="heading-lg font-display font-bold text-primary-600">Demo Quiz Lobby</h1>
                <p className="body-sm text-text-muted">Demo Room: {currentRoom.id}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="outline-primary" onClick={leaveDemoRoom}>
                Leave Demo
              </Button>
              {currentRoom.players.length >= 2 && currentPlayer && (
                <Button variant="primary" elevated onClick={startDemoGame}>
                  Start Demo Game
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 p-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Players */}
            <Card variant="elevated" padding="md" className="glow-primary">
              <h3 className="heading-md font-display font-bold text-primary-600 mb-4">
                Players ({currentRoom.players.length}/8)
              </h3>
              <div className="space-y-3">
                {currentRoom.players.map((player) => (
                  <div key={player.id} className="flex items-center justify-between p-3 bg-background-secondary rounded-md border border-border-primary">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{player.avatar}</span>
                      <div>
                        <p className="font-mono font-bold text-text-primary">{player.username}</p>
                        <p className="text-xs text-text-muted">Score: {player.score}</p>
                      </div>
                    </div>
                    <div className={`w-3 h-3 rounded-full ${player.isReady ? 'bg-success-500' : 'bg-gray-600'}`} />
                  </div>
                ))}
                
                {/* Empty slots */}
                {[...Array(Math.max(0, currentRoom.maxPlayers - currentRoom.players.length))].map((_, i) => (
                  <div key={`empty-${i}`} className="flex items-center justify-center p-3 bg-background-primary rounded-md border border-border-secondary border-dashed">
                    <span className="text-text-muted body-sm">Waiting for player...</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Game Info */}
            <Card variant="default" padding="md">
              <h3 className="heading-md font-display font-bold text-primary-600 mb-4">
                Game Settings
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-text-muted">Questions:</span>
                  <span className="text-text-primary font-mono">{currentRoom.settings.questionCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Time per question:</span>
                  <span className="text-text-primary font-mono">{currentRoom.settings.timePerQuestion} seconds</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Categories:</span>
                  <span className="text-text-primary font-mono">Mixed</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Difficulty:</span>
                  <span className="text-text-primary font-mono">Progressive</span>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-navy-900 rounded-md border border-border-secondary">
                <h4 className="body-sm font-mono text-success-500 mb-2">How to Play:</h4>
                <ul className="text-xs text-text-muted space-y-1">
                  <li>• Answer questions as quickly as possible</li>
                  <li>• Faster correct answers = more points</li>
                  <li>• Wrong answers = no points</li>
                  <li>• Highest score wins!</li>
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Playing Screen
  if ((gameState === 'question' || gameState === 'answer_reveal') && currentRoom && currentRoom.currentQuestion) {
    return (
      <div className="h-screen flex flex-col">
        {/* Header */}
        <div className="border-b border-border-primary p-4 bg-background-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <TrophyIcon className="w-8 h-8 text-primary-500" />
              <div>
                <h1 className="heading-lg font-display font-bold text-text-primary">
                  Question {currentRoom.questionNumber} of {currentRoom.settings.questionCount}
                </h1>
                <p className="body-sm text-text-muted">{currentRoom.currentQuestion.category} • {currentRoom.currentQuestion.difficulty}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <ClockIcon className="w-5 h-5 text-warning-500" />
                <span className="financial-lg font-mono font-bold text-warning-500">
                  {timeLeft}s
                </span>
              </div>
              <Button variant="ghost" size="sm" onClick={leaveDemoRoom}>
                Leave Demo
              </Button>
            </div>
          </div>
        </div>

        <div className="flex-1 flex">
          {/* Question Area */}
          <div className="flex-1 p-6 flex items-center justify-center">
            <div className="max-w-4xl w-full space-y-8">
              {/* Question */}
              <Card variant="elevated" padding="lg" className="glow-primary">
                <h2 className="heading-xl font-display text-text-primary mb-6 text-center">
                  {currentRoom.currentQuestion.text}
                </h2>
                
                {/* Options */}
                <div className="grid grid-cols-2 gap-4">
                  {currentRoom.currentQuestion.options.map((option, index) => {
                    let buttonVariant: 'outline-primary' | 'primary' | 'danger' = 'outline-primary';
                    let buttonClass = '';
                    
                    if (showExplanation || gameState === 'answer_reveal') {
                      if (index === currentRoom.currentQuestion!.correctAnswer) {
                        buttonVariant = 'primary';
                        buttonClass = 'border-success-500 text-success-500 bg-success-50';
                      } else if (index === reduxSelectedAnswer && index !== currentRoom.currentQuestion!.correctAnswer) {
                        buttonVariant = 'danger';
                        buttonClass = 'border-error-500 text-error-500 bg-error-50';
                      }
                    } else if (reduxSelectedAnswer === index) {
                      buttonVariant = 'primary';
                    }
                    
                    return (
                      <Button
                        key={index}
                        variant={buttonVariant}
                        size="lg"
                        onClick={() => {
                          if (!hasAnswered && gameState === 'question') {
                            handleSelectAnswer(index);
                            handleSubmitAnswer(index);
                          }
                        }}
                        disabled={hasAnswered || gameState === 'answer_reveal'}
                        className={`h-16 text-left justify-start ${buttonClass}`}
                        leftIcon={
                          (showExplanation || gameState === 'answer_reveal') && index === currentRoom.currentQuestion!.correctAnswer ? (
                            <CheckCircleIcon className="w-5 h-5" />
                          ) : (showExplanation || gameState === 'answer_reveal') && index === reduxSelectedAnswer && index !== currentRoom.currentQuestion!.correctAnswer ? (
                            <XMarkIcon className="w-5 h-5" />
                          ) : (
                            <span className="w-5 h-5 flex items-center justify-center bg-background-secondary rounded text-text-primary font-bold text-sm">
                              {String.fromCharCode(65 + index)}
                            </span>
                          )
                        }
                      >
                        {option}
                      </Button>
                    );
                  })}
                </div>
                
                {/* Explanation */}
                {(showExplanation || gameState === 'answer_reveal') && currentRoom.currentQuestion.explanation && (
                  <div className="mt-6 p-4 bg-navy-900 rounded-md border border-border-secondary">
                    <div className="flex items-start space-x-2">
                      <SparklesIcon className="w-5 h-5 text-success-500 mt-0.5" />
                      <div>
                        <h4 className="body-sm font-mono text-success-500 mb-1">Explanation:</h4>
                        <p className="body-sm text-text-secondary">{currentRoom.currentQuestion.explanation}</p>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          </div>

          {/* Leaderboard */}
          <div className="w-80 border-l border-border-primary p-4 bg-background-secondary">
            <Card variant="elevated" padding="md">
              <h3 className="heading-md font-display font-bold text-primary-600 mb-4">
                Live Leaderboard
              </h3>
              <div className="space-y-2">
                {[...currentRoom.players]
                  .sort((a, b) => b.score - a.score)
                  .map((player, index) => (
                    <div
                      key={player.id}
                      className={`flex items-center justify-between p-3 rounded-md ${
                        index === 0 ? 'bg-gold-50 border border-gold-500' :
                        index === 1 ? 'bg-gray-100 border border-gray-400' :
                        index === 2 ? 'bg-orange-50 border border-orange-400' :
                        'bg-background-secondary border border-border-primary'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-lg font-bold text-gray-900">#{index + 1}</span>
                        <span className="text-lg">{player.avatar || 'P'}</span>
                        <div>
                          <p className="font-mono font-bold text-gray-900">{player.username}</p>
                          <p className="text-xs text-gray-600">{player.score} points</p>
                        </div>
                      </div>
                      {index === 0 && <TrophyIcon className="w-5 h-5 text-gold-500" />}
                    </div>
                  ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Results Screen
  if (gameState === 'final_results' && currentRoom) {
    const sortedPlayers = [...currentRoom.players].sort((a, b) => b.score - a.score);
    const playerRank = sortedPlayers.findIndex(p => p.username === currentPlayer?.username) + 1;
    
    return (
      <div className="h-screen flex items-center justify-center p-6">
        <div className="text-center space-y-8 max-w-2xl">
          <div className="space-y-4">
            <TrophyIcon className="w-20 h-20 text-primary-500 mx-auto" />
            <h1 className="display-lg font-display font-bold text-primary-600">Game Over!</h1>
            <p className="heading-md text-text-secondary">
              You finished #{playerRank} with {sortedPlayers.find(p => p.username === currentPlayer?.username)?.score || 0} points
            </p>
          </div>
          
          {/* Final Leaderboard */}
          <Card variant="elevated" padding="lg" className="glow-primary">
            <h3 className="heading-lg font-display font-bold text-primary-600 mb-6">Final Results</h3>
            <div className="space-y-3">
              {sortedPlayers.map((player, index) => (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-4 rounded-md ${
                    index === 0 ? 'bg-gold-50 border border-gold-500' :
                    'bg-background-secondary border border-border-primary'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <span className="financial-lg font-bold text-gray-900">#{index + 1}</span>
                    <span className="text-2xl">{player.avatar || 'P'}</span>
                    <span className="font-mono font-bold text-gray-900">{player.username}</span>
                  </div>
                  <span className="financial-lg font-mono font-bold text-success-500">
                    {player.score}
                  </span>
                </div>
              ))}
            </div>
          </Card>
          
          <div className="flex space-x-4 justify-center">
            <Button variant="primary" elevated onClick={() => dispatch(setGameState('lobby'))}>
              Play Again
            </Button>
            <Button variant="outline-primary" onClick={leaveDemoRoom}>
              Back to Menu
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}