# BeaconWealth Sandbox Worker

A secure code execution environment for the BeaconWealth Portfolio Lab module, providing isolated JavaScript and Python execution with comprehensive security measures.

## Features

### 🔒 Security
- **Multi-layer isolation**: Docker containers, VM2 sandboxing, process isolation
- **Code analysis**: Static analysis for dangerous patterns and security violations
- **Resource limits**: CPU, memory, execution time, and file system restrictions
- **Network isolation**: No external internet access, controlled internal communication
- **Input validation**: Comprehensive sanitization and validation of all inputs

### 🚀 Execution Engines
- **JavaScript**: VM2-based secure execution with financial utilities
- **Python**: Subprocess isolation with restricted environment
- **Financial Libraries**: Pre-installed safe financial calculation functions
- **Mock Data**: Offline market data for demo and testing purposes

### 📊 Monitoring & Logging
- **Real-time metrics**: Execution time, memory usage, CPU utilization
- **Security events**: Comprehensive logging of security violations
- **Performance tracking**: Detailed execution statistics and trends
- **Health monitoring**: Service health checks and status reporting

## Quick Start

### Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Run security tests specifically
npm run test:security
```

### Production (Docker)

```bash
# Build and start with Docker Compose
docker-compose up --build

# Or build and run manually
docker build -t beaconwealth-sandbox .
docker run -p 3001:3001 beaconwealth-sandbox
```

## API Endpoints

### Code Execution
```http
POST /execute
Content-Type: application/json

{
  "code": "console.log('Hello, World!');",
  "language": "javascript",
  "userId": "user123",
  "timeout": 30000,
  "memoryLimit": 268435456
}
```

### Health Check
```http
GET /health
```

### Metrics
```http
GET /metrics
```

### Active Executions
```http
GET /executions
```

### Cancel Execution
```http
DELETE /executions/{executionId}
```

## Security Architecture

### Container Security
- **Base Image**: Alpine Linux with minimal packages
- **Non-root User**: Runs as dedicated `sandbox` user (UID 1001)
- **Read-only Filesystem**: Prevents file system modifications
- **Resource Limits**: CPU (0.5 cores), Memory (256MB), Disk (100MB)
- **Capability Dropping**: Removes all unnecessary Linux capabilities

### Code Execution Security
- **Pattern Detection**: Blocks dangerous code patterns (eval, require, imports)
- **Sandbox Environment**: Isolated execution context with limited globals
- **Timeout Protection**: Automatic termination of long-running code
- **Memory Monitoring**: Real-time memory usage tracking and limits

### Network Security
- **Internal Network**: Docker bridge network with no external access
- **API Communication**: Controlled communication with backend API only
- **Rate Limiting**: Multiple tiers of rate limiting for different operations

## Financial Libraries

### JavaScript
```javascript
// Calculate returns
const simpleReturn = FinancialUtils.calculateReturn(1000, 1200);
const compoundReturn = FinancialUtils.calculateCompoundReturn(0.08, 5);

// Risk metrics
const sharpeRatio = FinancialUtils.calculateSharpeRatio(returns, 0.02);
const volatility = FinancialUtils.calculateVolatility(returns);

// Market data
const price = MarketData.getPrice('AAPL');
const data = MarketData.getData('GOOGL');
const multiple = MarketData.getMultiple(['AAPL', 'MSFT']);
```

### Python
```python
# Calculate returns
simple_return = FinancialUtils.calculate_return(1000, 1200)
compound_return = FinancialUtils.calculate_compound_return(0.08, 5)

# Risk metrics
sharpe_ratio = FinancialUtils.calculate_sharpe_ratio(returns, 0.02)
volatility = FinancialUtils.calculate_volatility(returns)

# Market data
price = MarketData.get_price('AAPL')
data = MarketData.get_data('GOOGL')
multiple = MarketData.get_multiple(['AAPL', 'MSFT'])
```

## Configuration

### Environment Variables
```bash
# Server Configuration
PORT=3001
HOST=localhost
NODE_ENV=development

# Security Configuration
JWT_SECRET=your-jwt-secret
SANDBOX_SECRET=your-sandbox-secret

# Resource Limits
MAX_EXECUTION_TIME=30000
MAX_MEMORY_USAGE=268435456
MAX_CPU_USAGE=0.5
MAX_CONCURRENT_EXECUTIONS=10

# Security Limits
MAX_CODE_LENGTH=50000
MAX_NESTING_LEVEL=20
RATE_LIMIT_WINDOW=60000
RATE_LIMIT_MAX_REQUESTS=10

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
```

### Docker Configuration
```yaml
# Resource limits in docker-compose.yml
deploy:
  resources:
    limits:
      cpus: '0.5'
      memory: 256M
    reservations:
      cpus: '0.1'
      memory: 64M
```

## Security Best Practices

### Code Validation
1. **Static Analysis**: All code is analyzed for dangerous patterns before execution
2. **Length Limits**: Code size is limited to prevent resource exhaustion
3. **Nesting Limits**: Deep nesting is blocked to prevent stack overflow attacks
4. **Pattern Blocking**: Specific patterns like `require()`, `eval()`, `import` are blocked

### Runtime Security
1. **Isolated Execution**: Each execution runs in a separate context
2. **Resource Monitoring**: Real-time monitoring of CPU, memory, and execution time
3. **Automatic Termination**: Long-running or resource-intensive code is automatically stopped
4. **Audit Logging**: All executions and security events are logged

### Network Security
1. **No External Access**: Sandbox containers cannot access the internet
2. **Internal Communication**: Only controlled communication with backend API
3. **Rate Limiting**: Multiple layers of rate limiting prevent abuse

## Monitoring

### Health Checks
The sandbox worker provides comprehensive health monitoring:
- Service status (healthy/degraded/unhealthy)
- Execution engine status
- Resource utilization
- Security event counts

### Metrics
- Total executions (successful/failed)
- Average execution time
- Memory and CPU usage
- Security violations
- Active executions

### Logging
- Structured JSON logging with Winston
- Security event logging
- Performance metrics
- Error tracking and debugging

## Development

### Adding New Financial Functions
1. Add function to `JavaScriptExecutor.createFinancialUtils()`
2. Add corresponding Python function to `PythonExecutor.createSecurePythonWrapper()`
3. Add tests to verify security and functionality
4. Update documentation

### Security Testing
```bash
# Run security-specific tests
npm run test:security

# Test with malicious code patterns
npm test -- --testNamePattern="security"
```

## Deployment

### Production Checklist
- [ ] Set strong JWT secrets
- [ ] Configure proper resource limits
- [ ] Enable security logging
- [ ] Set up monitoring and alerting
- [ ] Configure network isolation
- [ ] Test security measures
- [ ] Verify backup and recovery procedures

### Scaling
- Multiple sandbox worker instances can run behind a load balancer
- Redis is used for job queuing and coordination
- Each instance maintains its own execution pool
- Horizontal scaling is supported through Docker orchestration

## Troubleshooting

### Common Issues
1. **Memory Limit Exceeded**: Reduce `MAX_MEMORY_USAGE` or optimize code
2. **Execution Timeout**: Increase `MAX_EXECUTION_TIME` or optimize algorithms
3. **Security Violations**: Review code for blocked patterns
4. **Container Issues**: Check Docker logs and resource allocation

### Debug Mode
```bash
# Enable debug logging
LOG_LEVEL=debug npm run dev

# Check container logs
docker logs beaconwealth-sandbox-worker

# Monitor resource usage
docker stats beaconwealth-sandbox-worker
```

## Contributing

1. Follow security-first development practices
2. Add comprehensive tests for new features
3. Document security implications
4. Test with malicious code patterns
5. Update security documentation

## License

Private - BeaconWealth Platform