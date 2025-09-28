# BeaconWealth - Architectural Diagrams & Visual Documentation

This document contains comprehensive architectural diagrams using Mermaid syntax to visualize the BeaconWealth platform architecture.

## System Overview Architecture

### High-Level System Architecture
```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Browser]
        MOBILE[Mobile App - Future]
    end
    
    subgraph "Load Balancer & Proxy"
        NGINX[Nginx Reverse Proxy]
    end
    
    subgraph "Application Layer"
        FRONTEND[React Frontend]
        BACKEND[Node.js Backend API]
        SANDBOX[Isolated Sandbox]
    end
    
    subgraph "Data Layer"
        POSTGRES[(PostgreSQL Database)]
        REDIS[(Redis Cache)]
    end
    
    subgraph "External Services"
        OPENAI[OpenAI API]
        YAHOO[Yahoo Finance API]
        EMAIL[Email Service]
    end
    
    WEB --> NGINX
    MOBILE --> NGINX
    NGINX --> FRONTEND
    NGINX --> BACKEND
    
    FRONTEND --> BACKEND
    BACKEND --> SANDBOX
    BACKEND --> POSTGRES
    BACKEND --> REDIS
    BACKEND --> OPENAI
    BACKEND --> ALPHAV
    BACKEND --> EMAIL
    
    SANDBOX -.->|Isolated| BACKEND
```

### Container Architecture
```mermaid
graph TB
    subgraph "Docker Host"
        subgraph "Frontend Container"
            REACT[React App]
            NGINX_F[Nginx Server]
        end
        
        subgraph "Backend Container"
            EXPRESS[Express.js]
            SOCKETIO[Socket.IO]
        end
        
        subgraph "Sandbox Container Pool"
            SAND1[Sandbox 1]
            SAND2[Sandbox 2]
            SAND3[Sandbox N]
        end
        
        subgraph "Database Containers"
            PG[(PostgreSQL)]
            RD[(Redis)]
        end
        
        subgraph "Infrastructure"
            NGINX_MAIN[Main Nginx Proxy]
        end
    end
    
    NGINX_MAIN --> REACT
    NGINX_MAIN --> EXPRESS
    EXPRESS --> SAND1
    EXPRESS --> SAND2
    EXPRESS --> SAND3
    EXPRESS --> PG
    EXPRESS --> RD
```

## Module Architecture Diagrams

### AI Tutor Module Flow
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant AI as OpenAI API
    participant DB as Database
    participant R as Redis
    
    U->>F: Send message
    F->>B: POST /api/v1/tutor/chat
    B->>R: Check rate limit
    R-->>B: Rate limit OK
    B->>DB: Save user message
    B->>AI: Send to OpenAI
    AI-->>B: AI response
    B->>DB: Save AI response
    B->>F: Return response
    F->>U: Display AI message
    
    Note over B,AI: Streaming response for real-time feel
    B->>F: WebSocket stream chunks
    F->>U: Update UI progressively
```

### Stock Explorer Data Flow
```mermaid
flowchart TD
    A[User Search] --> B{Cache Hit?}
    B -->|Yes| C[Return Cached Data]
    B -->|No| D[Fetch from Yahoo Finance]
    D --> E[Process & Validate Data]
    E --> F[Cache Results]
    F --> G[Return to User]
    C --> H[Update UI]
    G --> H
    
    subgraph "Caching Strategy"
        I[Redis Cache]
        J[5min TTL for prices]
        K[1hr TTL for company data]
        L[24hr TTL for historical]
    end
    
    F --> I
    I --> J
    I --> K
    I --> L
```

### Portfolio Lab Security Flow
```mermaid
flowchart TD
    A[User Submits Code] --> B[Input Validation]
    B --> C{Code Safe?}
    C -->|No| D[Reject with Error]
    C -->|Yes| E[Create Sandbox Container]
    E --> F[Set Resource Limits]
    F --> G[Execute Code]
    G --> H{Execution Complete?}
    H -->|Timeout| I[Kill Container]
    H -->|Success| J[Collect Results]
    H -->|Error| K[Collect Error Info]
    I --> L[Return Timeout Error]
    J --> M[Sanitize Output]
    K --> N[Sanitize Error]
    M --> O[Return Results]
    N --> O
    L --> O
    O --> P[Cleanup Container]
```

### Quiz Arena Real-time Flow
```mermaid
sequenceDiagram
    participant P1 as Player 1
    participant P2 as Player 2
    participant S as Socket.IO Server
    participant G as Game Manager
    participant DB as Database
    
    P1->>S: Create Room
    S->>G: Initialize Game Room
    G->>DB: Save Room Data
    S->>P1: Room Created
    
    P2->>S: Join Room
    S->>G: Add Player to Room
    G->>DB: Update Room
    S->>P1: Player Joined
    S->>P2: Joined Successfully
    
    P1->>S: Start Game
    S->>G: Begin Game Session
    G->>DB: Load Questions
    G->>S: Send First Question
    S->>P1: Question Data
    S->>P2: Question Data
    
    P1->>S: Submit Answer
    P2->>S: Submit Answer
    S->>G: Process Answers
    G->>DB: Save Answers
    G->>S: Question Results
    S->>P1: Results & Scores
    S->>P2: Results & Scores
```

## Database Architecture

### Entity Relationship Diagram
```mermaid
erDiagram
    USERS ||--o{ USER_SESSIONS : has
    USERS ||--o{ TUTOR_CONVERSATIONS : creates
    USERS ||--o{ WATCHLISTS : owns
    USERS ||--o{ RETIREMENT_SCENARIOS : creates
    USERS ||--o{ PORTFOLIO_PROJECTS : owns
    USERS ||--o{ QUIZ_ROOMS : creates
    USERS ||--o{ ROOM_PARTICIPANTS : participates
    
    TUTOR_CONVERSATIONS ||--o{ TUTOR_MESSAGES : contains
    WATCHLISTS ||--o{ WATCHLIST_ITEMS : contains
    RETIREMENT_SCENARIOS ||--o{ SCENARIO_CALCULATIONS : has
    PORTFOLIO_PROJECTS ||--o{ PROJECT_EXECUTIONS : has
    QUIZ_ROOMS ||--o{ ROOM_PARTICIPANTS : has
    QUIZ_ROOMS ||--o{ GAME_SESSIONS : hosts
    GAME_SESSIONS ||--o{ PLAYER_ANSWERS : contains
    
    USERS {
        string id PK
        string email UK
        string password_hash
        string first_name
        string last_name
        string avatar_url
        boolean email_verified
        enum status
        enum subscription_tier
        json preferences
        timestamp created_at
        timestamp updated_at
    }
    
    TUTOR_CONVERSATIONS {
        string id PK
        string user_id FK
        string title
        string topic
        enum status
        int message_count
        timestamp created_at
    }
    
    QUIZ_ROOMS {
        string id PK
        string created_by FK
        string name
        int max_players
        enum status
        json settings
        timestamp created_at
    }
```

### Data Flow Architecture
```mermaid
flowchart LR
    subgraph "Application Layer"
        A[Controllers]
        B[Services]
        C[Repositories]
    end
    
    subgraph "Data Access Layer"
        D[Prisma ORM]
        E[Redis Client]
    end
    
    subgraph "Storage Layer"
        F[(PostgreSQL)]
        G[(Redis Cache)]
    end
    
    A --> B
    B --> C
    C --> D
    C --> E
    D --> F
    E --> G
    
    subgraph "Caching Strategy"
        H[API Response Cache]
        I[Session Cache]
        J[User Data Cache]
        K[Real-time Data Cache]
    end
    
    E --> H
    E --> I
    E --> J
    E --> K
```

## Security Architecture

### Authentication & Authorization Flow
```mermaid
sequenceDiagram
    participant C as Client
    participant A as Auth Service
    participant DB as Database
    participant R as Redis
    participant API as Protected API
    
    C->>A: Login Request
    A->>DB: Validate Credentials
    DB-->>A: User Data
    A->>A: Generate JWT Tokens
    A->>R: Store Refresh Token
    A-->>C: Access + Refresh Tokens
    
    C->>API: API Request + Access Token
    API->>API: Validate JWT
    API->>R: Check Token Blacklist
    R-->>API: Token Valid
    API-->>C: API Response
    
    Note over C,API: Token Refresh Flow
    C->>A: Refresh Token Request
    A->>R: Validate Refresh Token
    R-->>A: Token Valid
    A->>A: Generate New Access Token
    A-->>C: New Access Token
```

### Sandbox Security Layers
```mermaid
flowchart TD
    A[User Code Input] --> B[Input Validation Layer]
    B --> C[Static Code Analysis]
    C --> D{Security Check Pass?}
    D -->|No| E[Reject Request]
    D -->|Yes| F[Docker Container Creation]
    
    subgraph "Container Security"
        F --> G[Resource Limits]
        G --> H[Network Isolation]
        H --> I[Filesystem Restrictions]
        I --> J[Process Isolation]
    end
    
    J --> K[Code Execution]
    K --> L[Output Sanitization]
    L --> M[Container Cleanup]
    M --> N[Return Results]
    
    subgraph "Security Monitoring"
        O[Resource Monitor]
        P[Network Monitor]
        Q[Process Monitor]
    end
    
    K --> O
    K --> P
    K --> Q
```

## Deployment Architecture

### Production Deployment Flow
```mermaid
flowchart TD
    A[Developer Push] --> B[GitHub Actions]
    B --> C[Run Tests]
    C --> D{Tests Pass?}
    D -->|No| E[Notify Developer]
    D -->|Yes| F[Build Docker Images]
    F --> G[Push to Registry]
    G --> H[Deploy to Production]
    
    subgraph "Production Environment"
        H --> I[Load Balancer]
        I --> J[Frontend Containers]
        I --> K[Backend Containers]
        K --> L[Database Cluster]
        K --> M[Redis Cluster]
        K --> N[Sandbox Pool]
    end
    
    subgraph "Monitoring"
        O[Health Checks]
        P[Metrics Collection]
        Q[Log Aggregation]
        R[Alerting]
    end
    
    J --> O
    K --> O
    L --> P
    M --> P
    N --> Q
    O --> R
```

### Scaling Strategy
```mermaid
graph TB
    subgraph "Load Balancer"
        LB[Nginx Load Balancer]
    end
    
    subgraph "Frontend Tier - Auto Scaling"
        F1[Frontend Instance 1]
        F2[Frontend Instance 2]
        F3[Frontend Instance N]
    end
    
    subgraph "Backend Tier - Auto Scaling"
        B1[Backend Instance 1]
        B2[Backend Instance 2]
        B3[Backend Instance N]
    end
    
    subgraph "Sandbox Pool - Dynamic Scaling"
        S1[Sandbox Container 1]
        S2[Sandbox Container 2]
        S3[Sandbox Container N]
    end
    
    subgraph "Data Tier - Master/Replica"
        DB1[(PostgreSQL Master)]
        DB2[(PostgreSQL Replica)]
        R1[(Redis Master)]
        R2[(Redis Replica)]
    end
    
    LB --> F1
    LB --> F2
    LB --> F3
    
    F1 --> B1
    F2 --> B2
    F3 --> B3
    
    B1 --> S1
    B2 --> S2
    B3 --> S3
    
    B1 --> DB1
    B2 --> DB1
    B3 --> DB1
    
    DB1 --> DB2
    R1 --> R2
```

## Performance Architecture

### Caching Strategy
```mermaid
flowchart TD
    A[Client Request] --> B{Browser Cache?}
    B -->|Hit| C[Return Cached Response]
    B -->|Miss| D[CDN Cache Check]
    D -->|Hit| E[Return from CDN]
    D -->|Miss| F[Application Server]
    
    F --> G{Redis Cache?}
    G -->|Hit| H[Return Cached Data]
    G -->|Miss| I[Database Query]
    I --> J[Cache Result]
    J --> K[Return Response]
    
    subgraph "Cache Layers"
        L[Browser Cache - 1hr]
        M[CDN Cache - 24hr]
        N[Redis Cache - Variable TTL]
        O[Database - Persistent]
    end
    
    C --> L
    E --> M
    H --> N
    I --> O
```

### Real-time Performance Optimization
```mermaid
sequenceDiagram
    participant C as Client
    participant LB as Load Balancer
    participant WS as WebSocket Server
    participant Q as Message Queue
    participant DB as Database
    
    Note over C,DB: Connection Management
    C->>LB: WebSocket Connection
    LB->>WS: Route to Server
    WS->>C: Connection Established
    
    Note over C,DB: Message Broadcasting
    C->>WS: Send Message
    WS->>Q: Queue Message
    Q->>WS: Process Message
    WS->>DB: Persist if needed
    WS->>C: Broadcast to Room
    
    Note over C,DB: Connection Pooling
    WS->>WS: Manage Connection Pool
    WS->>WS: Heartbeat Monitoring
    WS->>WS: Auto-reconnection Logic
```

## Monitoring & Observability

### System Monitoring Architecture
```mermaid
flowchart TD
    subgraph "Application Components"
        A[Frontend]
        B[Backend API]
        C[Database]
        D[Redis]
        E[Sandbox Pool]
    end
    
    subgraph "Monitoring Stack"
        F[Metrics Collection]
        G[Log Aggregation]
        H[Tracing]
        I[Health Checks]
    end
    
    subgraph "Observability Platform"
        J[Prometheus]
        K[Grafana]
        L[ELK Stack]
        M[Jaeger]
    end
    
    subgraph "Alerting"
        N[Alert Manager]
        O[Notification Channels]
    end
    
    A --> F
    B --> F
    C --> F
    D --> F
    E --> F
    
    A --> G
    B --> G
    
    B --> H
    
    A --> I
    B --> I
    C --> I
    D --> I
    
    F --> J
    G --> L
    H --> M
    I --> N
    
    J --> K
    L --> K
    M --> K
    
    N --> O
```

## Development Workflow

### CI/CD Pipeline
```mermaid
flowchart TD
    A[Developer Commit] --> B[GitHub Webhook]
    B --> C[GitHub Actions]
    
    subgraph "CI Pipeline"
        C --> D[Checkout Code]
        D --> E[Install Dependencies]
        E --> F[Lint & Format Check]
        F --> G[Type Check]
        G --> H[Unit Tests]
        H --> I[Integration Tests]
        I --> J[Build Applications]
        J --> K[E2E Tests]
    end
    
    subgraph "CD Pipeline"
        K --> L{Branch Check}
        L -->|main| M[Build Docker Images]
        L -->|develop| N[Deploy to Staging]
        L -->|feature| O[Deploy to Preview]
        
        M --> P[Push to Registry]
        P --> Q[Deploy to Production]
        Q --> R[Health Check]
        R --> S{Deployment Success?}
        S -->|Yes| T[Complete]
        S -->|No| U[Rollback]
    end
    
    subgraph "Notifications"
        V[Slack Notifications]
        W[Email Alerts]
        X[GitHub Status]
    end
    
    T --> V
    U --> W
    S --> X
```

### Development Environment Setup
```mermaid
flowchart TD
    A[Clone Repository] --> B[Install Node.js 18+]
    B --> C[Install pnpm]
    C --> D[Install Docker]
    D --> E[Run Setup Script]
    
    subgraph "Setup Process"
        E --> F[Install Dependencies]
        F --> G[Setup Environment Files]
        G --> H[Start Docker Services]
        H --> I[Run Database Migrations]
        I --> J[Seed Test Data]
    end
    
    J --> K[Development Ready]
    
    subgraph "Development Commands"
        L[pnpm run dev - Start all services]
        M[pnpm run test - Run tests]
        N[pnpm run lint - Code quality]
        O[pnpm run build - Build for production]
    end
    
    K --> L
    K --> M
    K --> N
    K --> O
```

This comprehensive architectural documentation provides visual representations of all major system components, data flows, security measures, and operational procedures for the BeaconWealth platform.