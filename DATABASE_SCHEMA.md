# BeaconWealth - Database Schema Design

## Database Architecture Overview

### Primary Database: PostgreSQL 15+
- **ACID Compliance**: Ensures data consistency and reliability
- **JSON Support**: Native JSON/JSONB for flexible data storage
- **Full-Text Search**: Built-in search capabilities
- **Extensibility**: PostGIS for potential geographic features
- **Performance**: Advanced indexing and query optimization

### Caching Layer: Redis 7.0+
- **Session Storage**: User sessions and authentication tokens
- **API Caching**: Frequently accessed data caching
- **Real-time Data**: WebSocket connection management
- **Rate Limiting**: Request throttling and abuse prevention

## Core Schema Design

### 1. User Management & Authentication

#### Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(500),
    email_verified BOOLEAN DEFAULT FALSE,
    email_verification_token VARCHAR(255),
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMP,
    last_login TIMESTAMP,
    login_count INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted')),
    subscription_tier VARCHAR(20) DEFAULT 'free' CHECK (subscription_tier IN ('free', 'premium', 'enterprise')),
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_subscription ON users(subscription_tier);
CREATE INDEX idx_users_created_at ON users(created_at);
```

#### User Sessions Table
```sql
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(500) NOT NULL,
    device_info JSONB,
    ip_address INET,
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_sessions_refresh_token ON user_sessions(refresh_token);
CREATE INDEX idx_sessions_expires_at ON user_sessions(expires_at);
```

#### User Preferences Table
```sql
CREATE TABLE user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL,
    preferences JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, category)
);

CREATE INDEX idx_user_preferences_user_id ON user_preferences(user_id);
CREATE INDEX idx_user_preferences_category ON user_preferences(category);
```

### 2. AI Tutor Module Schema

#### Conversations Table
```sql
CREATE TABLE tutor_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200),
    topic VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deleted')),
    message_count INTEGER DEFAULT 0,
    total_tokens INTEGER DEFAULT 0,
    last_message_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_conversations_user_id ON tutor_conversations(user_id);
CREATE INDEX idx_conversations_status ON tutor_conversations(status);
CREATE INDEX idx_conversations_topic ON tutor_conversations(topic);
CREATE INDEX idx_conversations_last_message ON tutor_conversations(last_message_at);
```

#### Messages Table
```sql
CREATE TABLE tutor_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES tutor_conversations(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    tokens INTEGER,
    metadata JSONB DEFAULT '{}',
    feedback_rating INTEGER CHECK (feedback_rating BETWEEN 1 AND 5),
    feedback_comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_messages_conversation_id ON tutor_messages(conversation_id);
CREATE INDEX idx_messages_role ON tutor_messages(role);
CREATE INDEX idx_messages_created_at ON tutor_messages(created_at);
```

#### Tutor Analytics Table
```sql
CREATE TABLE tutor_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id UUID,
    event_type VARCHAR(50) NOT NULL,
    event_data JSONB DEFAULT '{}',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tutor_analytics_user_id ON tutor_analytics(user_id);
CREATE INDEX idx_tutor_analytics_event_type ON tutor_analytics(event_type);
CREATE INDEX idx_tutor_analytics_timestamp ON tutor_analytics(timestamp);
```

### 3. Stock Explorer Module Schema

#### Watchlists Table
```sql
CREATE TABLE watchlists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_default BOOLEAN DEFAULT FALSE,
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_watchlists_user_id ON watchlists(user_id);
CREATE INDEX idx_watchlists_is_default ON watchlists(is_default);
```

#### Watchlist Items Table
```sql
CREATE TABLE watchlist_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    watchlist_id UUID NOT NULL REFERENCES watchlists(id) ON DELETE CASCADE,
    symbol VARCHAR(10) NOT NULL,
    added_price DECIMAL(10,2),
    notes TEXT,
    alerts JSONB DEFAULT '{}',
    position INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(watchlist_id, symbol)
);

CREATE INDEX idx_watchlist_items_watchlist_id ON watchlist_items(watchlist_id);
CREATE INDEX idx_watchlist_items_symbol ON watchlist_items(symbol);
```

#### Stock Data Cache Table
```sql
CREATE TABLE stock_data_cache (
    symbol VARCHAR(10) PRIMARY KEY,
    company_name VARCHAR(200),
    sector VARCHAR(100),
    industry VARCHAR(100),
    market_cap BIGINT,
    current_price DECIMAL(10,2),
    price_change DECIMAL(10,2),
    price_change_percent DECIMAL(5,2),
    volume BIGINT,
    avg_volume BIGINT,
    pe_ratio DECIMAL(8,2),
    dividend_yield DECIMAL(5,2),
    week_52_high DECIMAL(10,2),
    week_52_low DECIMAL(10,2),
    metadata JSONB DEFAULT '{}',
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_stock_cache_sector ON stock_data_cache(sector);
CREATE INDEX idx_stock_cache_market_cap ON stock_data_cache(market_cap);
CREATE INDEX idx_stock_cache_last_updated ON stock_data_cache(last_updated);
```

#### User Stock Searches Table
```sql
CREATE TABLE user_stock_searches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    search_query VARCHAR(200) NOT NULL,
    search_filters JSONB DEFAULT '{}',
    result_count INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_stock_searches_user_id ON user_stock_searches(user_id);
CREATE INDEX idx_stock_searches_query ON user_stock_searches(search_query);
CREATE INDEX idx_stock_searches_created_at ON user_stock_searches(created_at);
```

### 4. Retirement Simulator Module Schema

#### Retirement Scenarios Table
```sql
CREATE TABLE retirement_scenarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    is_default BOOLEAN DEFAULT FALSE,
    
    -- Personal Information
    current_age INTEGER NOT NULL,
    retirement_age INTEGER NOT NULL,
    life_expectancy INTEGER NOT NULL,
    current_salary DECIMAL(12,2),
    
    -- Financial Inputs
    current_savings DECIMAL(12,2) NOT NULL,
    monthly_contribution DECIMAL(10,2) NOT NULL,
    employer_match_percent DECIMAL(5,2) DEFAULT 0,
    employer_match_limit DECIMAL(10,2) DEFAULT 0,
    
    -- Assumptions
    annual_return_rate DECIMAL(5,2) NOT NULL,
    inflation_rate DECIMAL(5,2) NOT NULL,
    salary_growth_rate DECIMAL(5,2) DEFAULT 0,
    
    -- Additional Parameters
    social_security_benefit DECIMAL(10,2) DEFAULT 0,
    other_income DECIMAL(10,2) DEFAULT 0,
    healthcare_costs DECIMAL(10,2) DEFAULT 0,
    
    -- Metadata
    calculation_results JSONB,
    last_calculated TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_scenarios_user_id ON retirement_scenarios(user_id);
CREATE INDEX idx_scenarios_is_default ON retirement_scenarios(is_default);
CREATE INDEX idx_scenarios_last_calculated ON retirement_scenarios(last_calculated);
```

#### Scenario Calculations Table
```sql
CREATE TABLE scenario_calculations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scenario_id UUID NOT NULL REFERENCES retirement_scenarios(id) ON DELETE CASCADE,
    calculation_type VARCHAR(50) NOT NULL,
    year_by_year_data JSONB NOT NULL,
    summary_metrics JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_calculations_scenario_id ON scenario_calculations(scenario_id);
CREATE INDEX idx_calculations_type ON scenario_calculations(calculation_type);
```

#### Scenario Comparisons Table
```sql
CREATE TABLE scenario_comparisons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    scenario_ids UUID[] NOT NULL,
    comparison_results JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_comparisons_user_id ON scenario_comparisons(user_id);
CREATE INDEX idx_comparisons_scenario_ids ON scenario_comparisons USING GIN(scenario_ids);
```

### 5. Portfolio Lab Module Schema

#### Projects Table
```sql
CREATE TABLE portfolio_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    language VARCHAR(50) NOT NULL DEFAULT 'javascript',
    template_id UUID,
    is_public BOOLEAN DEFAULT FALSE,
    is_template BOOLEAN DEFAULT FALSE,
    
    -- Code and Files
    main_file_name VARCHAR(100) DEFAULT 'main.js',
    files JSONB NOT NULL DEFAULT '{}',
    
    -- Execution History
    last_executed TIMESTAMP,
    execution_count INTEGER DEFAULT 0,
    
    -- Metadata
    tags TEXT[],
    category VARCHAR(100),
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_projects_user_id ON portfolio_projects(user_id);
CREATE INDEX idx_projects_language ON portfolio_projects(language);
CREATE INDEX idx_projects_is_public ON portfolio_projects(is_public);
CREATE INDEX idx_projects_is_template ON portfolio_projects(is_template);
CREATE INDEX idx_projects_category ON portfolio_projects(category);
CREATE INDEX idx_projects_tags ON portfolio_projects USING GIN(tags);
```

#### Project Executions Table
```sql
CREATE TABLE project_executions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES portfolio_projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Execution Details
    code_snapshot JSONB NOT NULL,
    execution_time_ms INTEGER,
    memory_usage_mb INTEGER,
    
    -- Results
    output TEXT,
    error_message TEXT,
    status VARCHAR(20) NOT NULL CHECK (status IN ('success', 'error', 'timeout', 'memory_limit')),
    
    -- Security and Limits
    sandbox_id VARCHAR(100),
    resource_limits JSONB,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_executions_project_id ON project_executions(project_id);
CREATE INDEX idx_executions_user_id ON project_executions(user_id);
CREATE INDEX idx_executions_status ON project_executions(status);
CREATE INDEX idx_executions_created_at ON project_executions(created_at);
```

#### Code Templates Table
```sql
CREATE TABLE code_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    language VARCHAR(50) NOT NULL,
    category VARCHAR(100) NOT NULL,
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
    
    -- Template Content
    files JSONB NOT NULL DEFAULT '{}',
    starter_code TEXT,
    solution_code TEXT,
    
    -- Usage Statistics
    usage_count INTEGER DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0,
    rating_count INTEGER DEFAULT 0,
    
    -- Metadata
    tags TEXT[],
    learning_objectives TEXT[],
    prerequisites TEXT[],
    
    is_official BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_templates_language ON code_templates(language);
CREATE INDEX idx_templates_category ON code_templates(category);
CREATE INDEX idx_templates_difficulty ON code_templates(difficulty_level);
CREATE INDEX idx_templates_is_official ON code_templates(is_official);
CREATE INDEX idx_templates_tags ON code_templates USING GIN(tags);
```

### 6. Quiz Arena Module Schema

#### Quiz Rooms Table
```sql
CREATE TABLE quiz_rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    
    -- Room Configuration
    max_players INTEGER NOT NULL DEFAULT 8,
    questions_per_game INTEGER NOT NULL DEFAULT 10,
    time_per_question INTEGER NOT NULL DEFAULT 30,
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('easy', 'medium', 'hard', 'mixed')),
    categories TEXT[] DEFAULT '{}',
    
    -- Room State
    status VARCHAR(20) DEFAULT 'waiting' CHECK (status IN ('waiting', 'in_progress', 'finished', 'cancelled')),
    current_players INTEGER DEFAULT 0,
    game_started_at TIMESTAMP,
    game_ended_at TIMESTAMP,
    
    -- Settings
    is_private BOOLEAN DEFAULT FALSE,
    password_hash VARCHAR(255),
    allow_spectators BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_rooms_status ON quiz_rooms(status);
CREATE INDEX idx_rooms_created_by ON quiz_rooms(created_by);
CREATE INDEX idx_rooms_difficulty ON quiz_rooms(difficulty_level);
CREATE INDEX idx_rooms_categories ON quiz_rooms USING GIN(categories);
```

#### Room Participants Table
```sql
CREATE TABLE room_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES quiz_rooms(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) DEFAULT 'player' CHECK (role IN ('player', 'spectator', 'moderator')),
    
    -- Game State
    current_score INTEGER DEFAULT 0,
    questions_answered INTEGER DEFAULT 0,
    correct_answers INTEGER DEFAULT 0,
    average_response_time INTEGER DEFAULT 0,
    
    -- Participation
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    left_at TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    
    UNIQUE(room_id, user_id)
);

CREATE INDEX idx_participants_room_id ON room_participants(room_id);
CREATE INDEX idx_participants_user_id ON room_participants(user_id);
CREATE INDEX idx_participants_role ON room_participants(role);
```

#### Quiz Questions Table
```sql
CREATE TABLE quiz_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Question Content
    question_text TEXT NOT NULL,
    question_type VARCHAR(20) DEFAULT 'multiple_choice' CHECK (question_type IN ('multiple_choice', 'true_false', 'fill_blank')),
    options JSONB NOT NULL DEFAULT '[]',
    correct_answer VARCHAR(500) NOT NULL,
    explanation TEXT,
    
    -- Categorization
    category VARCHAR(100) NOT NULL,
    subcategory VARCHAR(100),
    difficulty_level VARCHAR(20) NOT NULL CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
    tags TEXT[] DEFAULT '{}',
    
    -- Usage Statistics
    times_used INTEGER DEFAULT 0,
    times_correct INTEGER DEFAULT 0,
    average_response_time INTEGER DEFAULT 0,
    
    -- Metadata
    source VARCHAR(200),
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_questions_category ON quiz_questions(category);
CREATE INDEX idx_questions_difficulty ON quiz_questions(difficulty_level);
CREATE INDEX idx_questions_is_active ON quiz_questions(is_active);
CREATE INDEX idx_questions_tags ON quiz_questions USING GIN(tags);
```

#### Game Sessions Table
```sql
CREATE TABLE game_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES quiz_rooms(id) ON DELETE CASCADE,
    
    -- Game Configuration
    questions JSONB NOT NULL,
    question_order UUID[] NOT NULL,
    current_question_index INTEGER DEFAULT 0,
    
    -- Game State
    status VARCHAR(20) DEFAULT 'starting' CHECK (status IN ('starting', 'in_progress', 'finished', 'cancelled')),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP,
    
    -- Results
    final_scores JSONB,
    winner_id UUID REFERENCES users(id),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_room_id ON game_sessions(room_id);
CREATE INDEX idx_sessions_status ON game_sessions(status);
CREATE INDEX idx_sessions_winner_id ON game_sessions(winner_id);
```

#### Player Answers Table
```sql
CREATE TABLE player_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    game_session_id UUID NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
    
    -- Answer Details
    answer_given VARCHAR(500),
    is_correct BOOLEAN NOT NULL,
    response_time_ms INTEGER NOT NULL,
    points_earned INTEGER DEFAULT 0,
    
    -- Timing
    question_started_at TIMESTAMP NOT NULL,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(game_session_id, user_id, question_id)
);

CREATE INDEX idx_answers_session_id ON player_answers(game_session_id);
CREATE INDEX idx_answers_user_id ON player_answers(user_id);
CREATE INDEX idx_answers_question_id ON player_answers(question_id);
CREATE INDEX idx_answers_is_correct ON player_answers(is_correct);
```

#### User Statistics Table
```sql
CREATE TABLE user_quiz_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Overall Statistics
    games_played INTEGER DEFAULT 0,
    games_won INTEGER DEFAULT 0,
    total_questions_answered INTEGER DEFAULT 0,
    total_correct_answers INTEGER DEFAULT 0,
    total_points_earned INTEGER DEFAULT 0,
    
    -- Performance Metrics
    average_accuracy DECIMAL(5,2) DEFAULT 0,
    average_response_time INTEGER DEFAULT 0,
    best_streak INTEGER DEFAULT 0,
    current_streak INTEGER DEFAULT 0,
    
    -- Category Performance
    category_stats JSONB DEFAULT '{}',
    
    -- Rankings
    global_rank INTEGER,
    weekly_rank INTEGER,
    monthly_rank INTEGER,
    
    -- Timestamps
    last_game_played TIMESTAMP,
    stats_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id)
);

CREATE INDEX idx_quiz_stats_user_id ON user_quiz_stats(user_id);
CREATE INDEX idx_quiz_stats_global_rank ON user_quiz_stats(global_rank);
CREATE INDEX idx_quiz_stats_games_won ON user_quiz_stats(games_won);
```

#### Achievements Table
```sql
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    
    -- Achievement Criteria
    criteria JSONB NOT NULL,
    points_reward INTEGER DEFAULT 0,
    badge_icon VARCHAR(200),
    
    -- Metadata
    is_active BOOLEAN DEFAULT TRUE,
    rarity VARCHAR(20) DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_achievements_category ON achievements(category);
CREATE INDEX idx_achievements_is_active ON achievements(is_active);
```

#### User Achievements Table
```sql
CREATE TABLE user_achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
    
    -- Achievement Details
    progress JSONB DEFAULT '{}',
    completed_at TIMESTAMP,
    is_completed BOOLEAN DEFAULT FALSE,
    
    -- Metadata
    earned_in_game_id UUID REFERENCES game_sessions(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id, achievement_id)
);

CREATE INDEX idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX idx_user_achievements_achievement_id ON user_achievements(achievement_id);
CREATE INDEX idx_user_achievements_completed ON user_achievements(is_completed);
```

## Database Optimization Strategy

### Indexing Strategy
```sql
-- Composite indexes for common query patterns
CREATE INDEX idx_messages_conversation_created ON tutor_messages(conversation_id, created_at);
CREATE INDEX idx_watchlist_items_user_symbol ON watchlist_items(watchlist_id, symbol);
CREATE INDEX idx_executions_user_project_created ON project_executions(user_id, project_id, created_at);
CREATE INDEX idx_participants_room_active ON room_participants(room_id, is_active);

-- Partial indexes for filtered queries
CREATE INDEX idx_users_active ON users(id) WHERE status = 'active';
CREATE INDEX idx_rooms_waiting ON quiz_rooms(id) WHERE status = 'waiting';
CREATE INDEX idx_questions_active_verified ON quiz_questions(id) WHERE is_active = TRUE AND is_verified = TRUE;

-- Full-text search indexes
CREATE INDEX idx_projects_search ON portfolio_projects USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));
CREATE INDEX idx_questions_search ON quiz_questions USING gin(to_tsvector('english', question_text));
```

### Partitioning Strategy
```sql
-- Partition large tables by date for better performance
CREATE TABLE tutor_messages_y2024m01 PARTITION OF tutor_messages
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

CREATE TABLE project_executions_y2024m01 PARTITION OF project_executions
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

CREATE TABLE player_answers_y2024m01 PARTITION OF player_answers
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
```

### Data Retention Policies
```sql
-- Automated cleanup of old data
CREATE OR REPLACE FUNCTION cleanup_old_data() RETURNS void AS $$
BEGIN
    -- Clean up old user sessions (older than 30 days)
    DELETE FROM user_sessions WHERE expires_at < NOW() - INTERVAL '30 days';
    
    -- Archive old tutor analytics (older than 1 year)
    INSERT INTO tutor_analytics_archive SELECT * FROM tutor_analytics WHERE timestamp < NOW() - INTERVAL '1 year';
    DELETE FROM tutor_analytics WHERE timestamp < NOW() - INTERVAL '1 year';
    
    -- Clean up old project executions (keep last 100 per project)
    WITH ranked_executions AS (
        SELECT id, ROW_NUMBER() OVER (PARTITION BY project_id ORDER BY created_at DESC) as rn
        FROM project_executions
    )
    DELETE FROM project_executions WHERE id IN (
        SELECT id FROM ranked_executions WHERE rn > 100
    );
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup to run daily
SELECT cron.schedule('cleanup-old-data', '0 2 * * *', 'SELECT cleanup_old_data();');
```

## Redis Schema Design

### Session Management
```
Key Pattern: session:{user_id}:{session_id}
Value: JSON object with session data
TTL: 24 hours (86400 seconds)

Example:
session:123e4567-e89b-12d3-a456-426614174000:abc123
{
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "email": "user@example.com",
  "permissions": ["read", "write"],
  "lastActivity": "2024-01-15T10:30:00Z"
}
```

### API Caching
```
Key Pattern: api:{endpoint}:{params_hash}
Value: JSON response data
TTL: Varies by endpoint (60s - 3600s)

Example:
api:stock-details:AAPL:hash123
{
  "symbol": "AAPL",
  "price": 150.25,
  "change": 2.15,
  "lastUpdated": "2024-01-15T15:30:00Z"
}
```

### Real-time Data
```
Key Pattern: realtime:{type}:{identifier}
Value: JSON data
TTL: 60 seconds

Example:
realtime:quiz-room:room123
{
  "roomId": "room123",
  "currentQuestion": 5,
  "timeRemaining": 15,
  "participants": ["user1", "user2", "user3"]
}
```

### Rate Limiting
```
Key Pattern: ratelimit:{user_id}:{endpoint}:{window}
Value: Request count
TTL: Window duration

Example:
ratelimit:user123:api-tutor-chat:60
Value: 10 (requests in last 60 seconds)
```

This comprehensive database schema provides a solid foundation for all BeaconWealth modules while ensuring scalability, performance, and data integrity.