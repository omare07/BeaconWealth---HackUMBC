-- Create enums first
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'DELETED');
CREATE TYPE "SubscriptionTier" AS ENUM ('FREE', 'PREMIUM', 'ENTERPRISE');
CREATE TYPE "ConversationStatus" AS ENUM ('ACTIVE', 'ARCHIVED', 'DELETED');
CREATE TYPE "MessageRole" AS ENUM ('USER', 'ASSISTANT', 'SYSTEM');
CREATE TYPE "DifficultyLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');
CREATE TYPE "ExecutionStatus" AS ENUM ('SUCCESS', 'ERROR', 'TIMEOUT', 'MEMORY_LIMIT');
CREATE TYPE "QuizDifficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD', 'MIXED');
CREATE TYPE "RoomStatus" AS ENUM ('WAITING', 'IN_PROGRESS', 'FINISHED', 'CANCELLED');
CREATE TYPE "ParticipantRole" AS ENUM ('PLAYER', 'SPECTATOR', 'MODERATOR');
CREATE TYPE "QuestionType" AS ENUM ('MULTIPLE_CHOICE', 'TRUE_FALSE', 'FILL_BLANK');
CREATE TYPE "GameStatus" AS ENUM ('STARTING', 'IN_PROGRESS', 'FINISHED', 'CANCELLED');
CREATE TYPE "AchievementRarity" AS ENUM ('COMMON', 'RARE', 'EPIC', 'LEGENDARY');

-- Users table
CREATE TABLE "users" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "email" TEXT UNIQUE NOT NULL,
    "password_hash" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "avatar_url" TEXT,
    "email_verified" BOOLEAN DEFAULT false,
    "email_verification_token" TEXT,
    "password_reset_token" TEXT,
    "password_reset_expires" TIMESTAMPTZ,
    "last_login" TIMESTAMPTZ,
    "login_count" INTEGER DEFAULT 0,
    "status" "UserStatus" DEFAULT 'ACTIVE',
    "subscription_tier" "SubscriptionTier" DEFAULT 'FREE',
    "preferences" JSONB DEFAULT '{}',
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ DEFAULT NOW()
);

-- User sessions table
CREATE TABLE "user_sessions" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "refresh_token" TEXT NOT NULL,
    "device_info" JSONB,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "created_at" TIMESTAMPTZ DEFAULT NOW()
);

-- Tutor conversations table
CREATE TABLE "tutor_conversations" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "title" TEXT,
    "topic" TEXT,
    "status" "ConversationStatus" DEFAULT 'ACTIVE',
    "message_count" INTEGER DEFAULT 0,
    "total_tokens" INTEGER DEFAULT 0,
    "last_message_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ DEFAULT NOW()
);

-- Tutor messages table
CREATE TABLE "tutor_messages" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "conversation_id" TEXT NOT NULL REFERENCES "tutor_conversations"("id") ON DELETE CASCADE,
    "role" "MessageRole" NOT NULL,
    "content" TEXT NOT NULL,
    "tokens" INTEGER,
    "metadata" JSONB DEFAULT '{}',
    "feedback_rating" INTEGER,
    "feedback_comment" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW()
);

-- Watchlists table
CREATE TABLE "watchlists" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "is_default" BOOLEAN DEFAULT false,
    "is_public" BOOLEAN DEFAULT false,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ DEFAULT NOW()
);

-- Watchlist items table
CREATE TABLE "watchlist_items" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "watchlist_id" TEXT NOT NULL REFERENCES "watchlists"("id") ON DELETE CASCADE,
    "symbol" TEXT NOT NULL,
    "added_price" DECIMAL(10, 2),
    "notes" TEXT,
    "alerts" JSONB DEFAULT '{}',
    "position" INTEGER DEFAULT 0,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE("watchlist_id", "symbol")
);

-- Retirement scenarios table
CREATE TABLE "retirement_scenarios" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "is_default" BOOLEAN DEFAULT false,
    "current_age" INTEGER NOT NULL,
    "retirement_age" INTEGER NOT NULL,
    "life_expectancy" INTEGER NOT NULL,
    "current_salary" DECIMAL(12, 2),
    "current_savings" DECIMAL(12, 2) NOT NULL,
    "monthly_contribution" DECIMAL(10, 2) NOT NULL,
    "employer_match_percent" DECIMAL(5, 2) DEFAULT 0,
    "employer_match_limit" DECIMAL(10, 2) DEFAULT 0,
    "annual_return_rate" DECIMAL(5, 2) NOT NULL,
    "inflation_rate" DECIMAL(5, 2) NOT NULL,
    "salary_growth_rate" DECIMAL(5, 2) DEFAULT 0,
    "social_security_benefit" DECIMAL(10, 2) DEFAULT 0,
    "other_income" DECIMAL(10, 2) DEFAULT 0,
    "healthcare_costs" DECIMAL(10, 2) DEFAULT 0,
    "calculation_results" JSONB,
    "last_calculated" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ DEFAULT NOW()
);

-- Portfolio projects table
CREATE TABLE "portfolio_projects" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "language" TEXT DEFAULT 'javascript',
    "template_id" TEXT,
    "is_public" BOOLEAN DEFAULT false,
    "is_template" BOOLEAN DEFAULT false,
    "main_file_name" TEXT DEFAULT 'main.js',
    "files" JSONB DEFAULT '{}',
    "last_executed" TIMESTAMPTZ,
    "execution_count" INTEGER DEFAULT 0,
    "tags" TEXT[] DEFAULT '{}',
    "category" TEXT,
    "difficulty_level" "DifficultyLevel",
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ DEFAULT NOW()
);

-- Project executions table
CREATE TABLE "project_executions" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "project_id" TEXT NOT NULL REFERENCES "portfolio_projects"("id") ON DELETE CASCADE,
    "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "code_snapshot" JSONB NOT NULL,
    "execution_time_ms" INTEGER,
    "memory_usage_mb" INTEGER,
    "output" TEXT,
    "error_message" TEXT,
    "status" "ExecutionStatus" NOT NULL,
    "sandbox_id" TEXT,
    "resource_limits" JSONB,
    "created_at" TIMESTAMPTZ DEFAULT NOW()
);

-- Quiz rooms table
CREATE TABLE "quiz_rooms" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "created_by" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "max_players" INTEGER DEFAULT 8,
    "questions_per_game" INTEGER DEFAULT 10,
    "time_per_question" INTEGER DEFAULT 30,
    "difficulty_level" "QuizDifficulty",
    "categories" TEXT[] DEFAULT '{}',
    "status" "RoomStatus" DEFAULT 'WAITING',
    "current_players" INTEGER DEFAULT 0,
    "game_started_at" TIMESTAMPTZ,
    "game_ended_at" TIMESTAMPTZ,
    "is_private" BOOLEAN DEFAULT false,
    "password_hash" TEXT,
    "allow_spectators" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ DEFAULT NOW()
);

-- Room participants table
CREATE TABLE "room_participants" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "room_id" TEXT NOT NULL REFERENCES "quiz_rooms"("id") ON DELETE CASCADE,
    "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "role" "ParticipantRole" DEFAULT 'PLAYER',
    "current_score" INTEGER DEFAULT 0,
    "questions_answered" INTEGER DEFAULT 0,
    "correct_answers" INTEGER DEFAULT 0,
    "average_response_time" INTEGER DEFAULT 0,
    "joined_at" TIMESTAMPTZ DEFAULT NOW(),
    "left_at" TIMESTAMPTZ,
    "is_active" BOOLEAN DEFAULT true,
    UNIQUE("room_id", "user_id")
);

-- Quiz questions table
CREATE TABLE "quiz_questions" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "created_by" TEXT,
    "question_text" TEXT NOT NULL,
    "question_type" "QuestionType" DEFAULT 'MULTIPLE_CHOICE',
    "options" JSONB DEFAULT '[]',
    "correct_answer" TEXT NOT NULL,
    "explanation" TEXT,
    "category" TEXT NOT NULL,
    "subcategory" TEXT,
    "difficulty_level" "QuizDifficulty" NOT NULL,
    "tags" TEXT[] DEFAULT '{}',
    "times_used" INTEGER DEFAULT 0,
    "times_correct" INTEGER DEFAULT 0,
    "average_response_time" INTEGER DEFAULT 0,
    "source" TEXT,
    "is_verified" BOOLEAN DEFAULT false,
    "is_active" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ DEFAULT NOW()
);

-- Game sessions table
CREATE TABLE "game_sessions" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "room_id" TEXT NOT NULL REFERENCES "quiz_rooms"("id") ON DELETE CASCADE,
    "questions" JSONB NOT NULL,
    "question_order" TEXT[] NOT NULL,
    "current_question_index" INTEGER DEFAULT 0,
    "status" "GameStatus" DEFAULT 'STARTING',
    "started_at" TIMESTAMPTZ DEFAULT NOW(),
    "ended_at" TIMESTAMPTZ,
    "final_scores" JSONB,
    "winner_id" TEXT REFERENCES "users"("id"),
    "created_at" TIMESTAMPTZ DEFAULT NOW()
);

-- Player answers table
CREATE TABLE "player_answers" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "game_session_id" TEXT NOT NULL REFERENCES "game_sessions"("id") ON DELETE CASCADE,
    "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "question_id" TEXT NOT NULL REFERENCES "quiz_questions"("id") ON DELETE CASCADE,
    "answer_given" TEXT,
    "is_correct" BOOLEAN NOT NULL,
    "response_time_ms" INTEGER NOT NULL,
    "points_earned" INTEGER DEFAULT 0,
    "question_started_at" TIMESTAMPTZ NOT NULL,
    "answered_at" TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE("game_session_id", "user_id", "question_id")
);

-- User quiz stats table
CREATE TABLE "user_quiz_stats" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "user_id" TEXT UNIQUE NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "games_played" INTEGER DEFAULT 0,
    "games_won" INTEGER DEFAULT 0,
    "total_questions_answered" INTEGER DEFAULT 0,
    "total_correct_answers" INTEGER DEFAULT 0,
    "total_points_earned" INTEGER DEFAULT 0,
    "average_accuracy" DECIMAL(5, 2) DEFAULT 0,
    "average_response_time" INTEGER DEFAULT 0,
    "best_streak" INTEGER DEFAULT 0,
    "current_streak" INTEGER DEFAULT 0,
    "category_stats" JSONB DEFAULT '{}',
    "global_rank" INTEGER,
    "weekly_rank" INTEGER,
    "monthly_rank" INTEGER,
    "last_game_played" TIMESTAMPTZ,
    "stats_updated_at" TIMESTAMPTZ DEFAULT NOW()
);

-- Achievements table
CREATE TABLE "achievements" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "name" TEXT UNIQUE NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "criteria" JSONB NOT NULL,
    "points_reward" INTEGER DEFAULT 0,
    "badge_icon" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "rarity" "AchievementRarity" DEFAULT 'COMMON',
    "created_at" TIMESTAMPTZ DEFAULT NOW()
);

-- User achievements table
CREATE TABLE "user_achievements" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "achievement_id" TEXT NOT NULL REFERENCES "achievements"("id") ON DELETE CASCADE,
    "progress" JSONB DEFAULT '{}',
    "completed_at" TIMESTAMPTZ,
    "is_completed" BOOLEAN DEFAULT false,
    "earned_in_game_id" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE("user_id", "achievement_id")
);

-- Create indexes for better performance
CREATE INDEX "idx_users_email" ON "users"("email");
CREATE INDEX "idx_user_sessions_user_id" ON "user_sessions"("user_id");
CREATE INDEX "idx_user_sessions_refresh_token" ON "user_sessions"("refresh_token");
CREATE INDEX "idx_tutor_conversations_user_id" ON "tutor_conversations"("user_id");
CREATE INDEX "idx_tutor_messages_conversation_id" ON "tutor_messages"("conversation_id");
CREATE INDEX "idx_watchlists_user_id" ON "watchlists"("user_id");
CREATE INDEX "idx_watchlist_items_watchlist_id" ON "watchlist_items"("watchlist_id");
CREATE INDEX "idx_retirement_scenarios_user_id" ON "retirement_scenarios"("user_id");
CREATE INDEX "idx_portfolio_projects_user_id" ON "portfolio_projects"("user_id");
CREATE INDEX "idx_project_executions_project_id" ON "project_executions"("project_id");
CREATE INDEX "idx_quiz_rooms_created_by" ON "quiz_rooms"("created_by");
CREATE INDEX "idx_room_participants_room_id" ON "room_participants"("room_id");
CREATE INDEX "idx_quiz_questions_category" ON "quiz_questions"("category");
CREATE INDEX "idx_quiz_questions_difficulty" ON "quiz_questions"("difficulty_level");

-- Enable Row Level Security (RLS)
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "tutor_conversations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "tutor_messages" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "watchlists" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "watchlist_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "retirement_scenarios" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "portfolio_projects" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "project_executions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "quiz_rooms" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "room_participants" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "quiz_questions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "game_sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "player_answers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_quiz_stats" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "achievements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_achievements" ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for service role access
CREATE POLICY "Service role can access all users" ON "users" FOR ALL USING (true);
CREATE POLICY "Service role can access all user_sessions" ON "user_sessions" FOR ALL USING (true);
CREATE POLICY "Service role can access all tutor_conversations" ON "tutor_conversations" FOR ALL USING (true);
CREATE POLICY "Service role can access all tutor_messages" ON "tutor_messages" FOR ALL USING (true);
CREATE POLICY "Service role can access all watchlists" ON "watchlists" FOR ALL USING (true);
CREATE POLICY "Service role can access all watchlist_items" ON "watchlist_items" FOR ALL USING (true);
CREATE POLICY "Service role can access all retirement_scenarios" ON "retirement_scenarios" FOR ALL USING (true);
CREATE POLICY "Service role can access all portfolio_projects" ON "portfolio_projects" FOR ALL USING (true);
CREATE POLICY "Service role can access all project_executions" ON "project_executions" FOR ALL USING (true);
CREATE POLICY "Service role can access all quiz_rooms" ON "quiz_rooms" FOR ALL USING (true);
CREATE POLICY "Service role can access all room_participants" ON "room_participants" FOR ALL USING (true);
CREATE POLICY "Service role can access all quiz_questions" ON "quiz_questions" FOR ALL USING (true);
CREATE POLICY "Service role can access all game_sessions" ON "game_sessions" FOR ALL USING (true);
CREATE POLICY "Service role can access all player_answers" ON "player_answers" FOR ALL USING (true);
CREATE POLICY "Service role can access all user_quiz_stats" ON "user_quiz_stats" FOR ALL USING (true);
CREATE POLICY "Service role can access all achievements" ON "achievements" FOR ALL USING (true);
CREATE POLICY "Service role can access all user_achievements" ON "user_achievements" FOR ALL USING (true);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON "users" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tutor_conversations_updated_at BEFORE UPDATE ON "tutor_conversations" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_watchlists_updated_at BEFORE UPDATE ON "watchlists" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_retirement_scenarios_updated_at BEFORE UPDATE ON "retirement_scenarios" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_portfolio_projects_updated_at BEFORE UPDATE ON "portfolio_projects" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_quiz_rooms_updated_at BEFORE UPDATE ON "quiz_rooms" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_quiz_questions_updated_at BEFORE UPDATE ON "quiz_questions" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();