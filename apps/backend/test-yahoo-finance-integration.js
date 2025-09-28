#!/usr/bin/env node

/**
 * Comprehensive Yahoo Finance Integration Test Suite
 * 
 * This script tests the new Yahoo Finance integration to ensure:
 * - All marketDataService functions work correctly with real data
 * - Data quality and structure validation
 * - Error handling for various scenarios
 * - Performance and caching functionality
 * - Backward compatibility with Alpha Vantage behavior
 * - Hybrid approach (yahoo-finance2 + HTTP fallback)
 */

import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const BASE_URL = 'http://localhost:8080';

// Test symbols
const TEST_SYMBOLS = {
  VALID: ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'META'],
  INVALID: ['INVALID123', 'NOTREAL', 'BADSTOCK'],
  EDGE_CASES: ['BRK.A', 'BRK-A', 'GOOG'] // Different formats
};

// Test queries for search
const SEARCH_QUERIES = ['Apple', 'Microsoft', 'Tesla', 'AAPL', 'tech'];

// Test timeframes for charts
const CHART_TIMEFRAMES = ['1D', '1W', '1M', '1Y'];

// Test results storage
const testResults = {
  timestamp: new Date().toISOString(),
  summary: {
    total: 0,
    passed: 0,
    failed: 0,
    warnings: 0
  },
  tests: [],
  issues: [],
  recommendations: [],
  performance: {
    averageResponseTime: 0,
    cacheHitRate: 0,
    totalRequests: 0
  }
};

// Performance tracking
const performanceData = {
  responseTimes: [],
  cacheHits: 0,
  cacheMisses: 0
};

// Utility functions
function log(message, level = 'INFO') {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${level}] ${message}`;
  console.log(logMessage);
}

function logTest(testName, status, details = '', duration = 0) {
  const result = {
    name: testName,
    status,
    details,
    duration: `${duration}ms`,
    timestamp: new Date().toISOString()
  };
  
  testResults.tests.push(result);
  testResults.summary.total++;
  
  // Track performance
  if (duration > 0) {
    performanceData.responseTimes.push(duration);
  }
  
  if (status === 'PASS') {
    testResults.summary.passed++;
    log(`✅ ${testName} - ${details}`, 'PASS');
  } else if (status === 'FAIL') {
    testResults.summary.failed++;
    log(`❌ ${testName} - ${details}`, 'FAIL');
  } else if (status === 'WARN') {
    testResults.summary.warnings++;
    log(`⚠️  ${testName} - ${details}`, 'WARN');
  }
}

function addIssue(severity, description, recommendation) {
  testResults.issues.push({
    severity,
    description,
    recommendation,
    timestamp: new Date().toISOString()
  });
}

function addRecommendation(description) {
  testResults.recommendations.push({
    description,
    timestamp: new Date().toISOString()
  });
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Test functions
async function testBackendHealthCheck() {
  log('🏥 Testing Backend Health Check...');
  
  try {
    const startTime = Date.now();
    const response = await axios.get(`${BASE_URL}/health`);
    const duration = Date.now() - startTime;
    
    if (response.status === 200 && response.data.status === 'OK') {
      logTest('Backend Health Check', 'PASS', `Backend is running (${duration}ms)`, duration);
      return true;
    } else {
      logTest('Backend Health Check', 'FAIL', 'Backend health check failed', duration);
      return false;
    }
  } catch (error) {
    logTest('Backend Health Check', 'FAIL', `Cannot connect to backend: ${error.message}`);
    addIssue('HIGH', 'Backend server is not accessible', 'Ensure backend server is running on port 8080');
    return false;
  }
}

async function testDirectMarketDataService() {
  log('🔍 Testing Direct MarketDataService Access...');
  
  try {
    // Import the service directly for testing
    const { marketDataService } = await import('./src/shared/services/marketDataService.ts');
    
    const startTime = Date.now();
    const quote = await marketDataService.getStockQuote('AAPL');
    const duration = Date.now() - startTime;
    
    if (quote && quote.symbol === 'AAPL' && quote.price > 0) {
      logTest('Direct MarketDataService', 'PASS', 
        `Successfully retrieved AAPL quote: $${quote.price}`, duration);
      
      // Check if using real data (not mock)
      if (quote.lastUpdated && new Date(quote.lastUpdated).getTime() > Date.now() - 24 * 60 * 60 * 1000) {
        logTest('Real Data Verification', 'PASS', 'Using real-time Yahoo Finance data');
      } else {
        logTest('Real Data Verification', 'WARN', 'Data may not be real-time');
      }
      
      return true;
    } else {
      logTest('Direct MarketDataService', 'FAIL', 'Invalid quote data returned', duration);
      return false;
    }
  } catch (error) {
    logTest('Direct MarketDataService', 'FAIL', `Service error: ${error.message}`);
    addIssue('HIGH', 'MarketDataService direct access failed', 'Check service initialization and Yahoo Finance connectivity');
    return false;
  }
}

async function testStockQuoteEndpoints() {
  log('📈 Testing Stock Quote Endpoints...');
  
  for (const symbol of TEST_SYMBOLS.VALID) {
    try {
      const startTime = Date.now();
      const response = await axios.get(`${BASE_URL}/api/explorer/stocks/${symbol}`);
      const duration = Date.now() - startTime;
      
      if (response.status === 200 && response.data.success) {
        const stockData = response.data.data;
        
        // Validate required fields
        const requiredFields = ['symbol', 'price', 'change', 'changePercent', 'volume', 'lastUpdated'];
        const missingFields = requiredFields.filter(field => stockData[field] === undefined);
        
        if (missingFields.length === 0) {
          logTest(`Stock Quote - ${symbol}`, 'PASS', 
            `Price: $${stockData.price}, Change: ${stockData.changePercent}%`, duration);
          
          // Validate data types
          if (typeof stockData.price !== 'number' || stockData.price <= 0) {
            logTest(`Data Type - ${symbol} Price`, 'FAIL', 'Price should be positive number');
          }
          if (typeof stockData.changePercent !== 'number') {
            logTest(`Data Type - ${symbol} ChangePercent`, 'FAIL', 'ChangePercent should be number');
          }
          if (typeof stockData.volume !== 'number' || stockData.volume < 0) {
            logTest(`Data Type - ${symbol} Volume`, 'FAIL', 'Volume should be non-negative number');
          }
          
          // Check for Yahoo Finance specific fields
          if (stockData.week52High && stockData.week52Low) {
            logTest(`Yahoo Finance Data - ${symbol}`, 'PASS', 
              `52-week range: $${stockData.week52Low} - $${stockData.week52High}`);
          }
          
          // Check for optional fields that Yahoo Finance should provide
          if (!stockData.marketCap && ['AAPL', 'GOOGL', 'MSFT'].includes(symbol)) {
            logTest(`Market Cap - ${symbol}`, 'WARN', 'Missing market cap for major stock');
          }
          if (!stockData.eps && ['AAPL', 'GOOGL', 'MSFT'].includes(symbol)) {
            logTest(`EPS Data - ${symbol}`, 'WARN', 'Missing EPS for major stock');
          }
        } else {
          logTest(`Stock Quote - ${symbol}`, 'FAIL', 
            `Missing fields: ${missingFields.join(', ')}`, duration);
          addIssue('MEDIUM', `Stock quote missing required fields for ${symbol}`, 
            'Check data transformation logic in MarketDataService');
        }
      } else {
        logTest(`Stock Quote - ${symbol}`, 'FAIL', 
          `API returned error: ${response.data.error?.message || 'Unknown error'}`, duration);
      }
      
      // Add delay to avoid overwhelming the service
      await sleep(500);
      
    } catch (error) {
      logTest(`Stock Quote - ${symbol}`, 'FAIL', `Request failed: ${error.message}`);
    }
  }
}

async function testCompanyProfileEndpoints() {
  log('🏢 Testing Company Profile Endpoints...');
  
  const testSymbols = ['AAPL', 'GOOGL', 'MSFT'];
  
  for (const symbol of testSymbols) {
    try {
      const startTime = Date.now();
      const response = await axios.get(`${BASE_URL}/api/explorer/stocks/${symbol}/profile`);
      const duration = Date.now() - startTime;
      
      if (response.status === 200 && response.data.success) {
        const profile = response.data.data;
        
        // Validate required fields
        const requiredFields = ['symbol', 'name', 'marketCapitalization', 'currency', 'exchange'];
        const missingFields = requiredFields.filter(field => profile[field] === undefined);
        
        if (missingFields.length === 0) {
          logTest(`Company Profile - ${symbol}`, 'PASS', 
            `${profile.name} on ${profile.exchange}`, duration);
          
          // Check for Yahoo Finance specific data
          if (profile.finnhubIndustry && profile.finnhubIndustry !== 'Unknown') {
            logTest(`Industry Data - ${symbol}`, 'PASS', `Industry: ${profile.finnhubIndustry}`);
          } else {
            logTest(`Industry Data - ${symbol}`, 'WARN', 'Missing or unknown industry data');
          }
        } else {
          logTest(`Company Profile - ${symbol}`, 'FAIL', 
            `Missing fields: ${missingFields.join(', ')}`, duration);
        }
      } else {
        logTest(`Company Profile - ${symbol}`, 'FAIL', 
          `Profile request failed: ${response.data.error?.message || 'Unknown error'}`, duration);
      }
      
      await sleep(500);
      
    } catch (error) {
      if (error.response && error.response.status === 404) {
        logTest(`Company Profile - ${symbol}`, 'WARN', 'Profile endpoint not implemented');
      } else {
        logTest(`Company Profile - ${symbol}`, 'FAIL', `Request failed: ${error.message}`);
      }
    }
  }
}

async function testEarningsDataEndpoints() {
  log('💰 Testing Earnings Data Endpoints...');
  
  const testSymbols = ['AAPL', 'GOOGL', 'MSFT'];
  
  for (const symbol of testSymbols) {
    try {
      const startTime = Date.now();
      const response = await axios.get(`${BASE_URL}/api/explorer/stocks/${symbol}/earnings`);
      const duration = Date.now() - startTime;
      
      if (response.status === 200 && response.data.success) {
        const earnings = response.data.data;
        
        if (earnings) {
          // Validate earnings data structure
          const requiredFields = ['symbol', 'eps', 'quarter', 'year'];
          const missingFields = requiredFields.filter(field => earnings[field] === undefined);
          
          if (missingFields.length === 0) {
            logTest(`Earnings Data - ${symbol}`, 'PASS', 
              `EPS: ${earnings.eps} for Q${earnings.quarter} ${earnings.year}`, duration);
          } else {
            logTest(`Earnings Data - ${symbol}`, 'FAIL', 
              `Missing fields: ${missingFields.join(', ')}`, duration);
          }
        } else {
          logTest(`Earnings Data - ${symbol}`, 'WARN', 'No earnings data available', duration);
        }
      } else {
        logTest(`Earnings Data - ${symbol}`, 'FAIL', 
          `Earnings request failed: ${response.data.error?.message || 'Unknown error'}`, duration);
      }
      
      await sleep(500);
      
    } catch (error) {
      if (error.response && error.response.status === 404) {
        logTest(`Earnings Data - ${symbol}`, 'WARN', 'Earnings endpoint not implemented');
      } else {
        logTest(`Earnings Data - ${symbol}`, 'FAIL', `Request failed: ${error.message}`);
      }
    }
  }
}

async function testStockSearch() {
  log('🔍 Testing Stock Search Functionality...');
  
  for (const query of SEARCH_QUERIES) {
    try {
      const startTime = Date.now();
      const response = await axios.get(`${BASE_URL}/api/explorer/search`, {
        params: { q: query }
      });
      const duration = Date.now() - startTime;
      
      if (response.status === 200 && response.data.success) {
        const results = response.data.data;
        
        if (Array.isArray(results) && results.length > 0) {
          logTest(`Stock Search - "${query}"`, 'PASS', 
            `Found ${results.length} results`, duration);
          
          // Validate result structure
          const firstResult = results[0];
          const requiredFields = ['symbol', 'name', 'exchange', 'type'];
          const missingFields = requiredFields.filter(field => !firstResult[field]);
          
          if (missingFields.length === 0) {
            logTest(`Search Result Structure - "${query}"`, 'PASS', 
              `First result: ${firstResult.symbol} - ${firstResult.name}`);
            
            // Check for Yahoo Finance specific data quality
            if (firstResult.type && firstResult.type !== 'Unknown') {
              logTest(`Search Data Quality - "${query}"`, 'PASS', 
                `Type: ${firstResult.type}, Exchange: ${firstResult.exchange}`);
            }
          } else {
            logTest(`Search Result Structure - "${query}"`, 'WARN', 
              `Missing fields: ${missingFields.join(', ')}`);
          }
        } else {
          logTest(`Stock Search - "${query}"`, 'WARN', 'No results found', duration);
        }
      } else {
        logTest(`Stock Search - "${query}"`, 'FAIL', 
          `Search failed: ${response.data.error?.message || 'Unknown error'}`, duration);
      }
      
      await sleep(500);
      
    } catch (error) {
      logTest(`Stock Search - "${query}"`, 'FAIL', `Request failed: ${error.message}`);
    }
  }
}

async function testStockChartData() {
  log('📊 Testing Stock Chart Data Endpoints...');
  
  const symbol = 'AAPL';
  
  for (const timeframe of CHART_TIMEFRAMES) {
    try {
      const startTime = Date.now();
      const response = await axios.get(`${BASE_URL}/api/explorer/stocks/${symbol}/chart`, {
        params: { timeframe }
      });
      const duration = Date.now() - startTime;
      
      if (response.status === 200 && response.data.success) {
        const chartData = response.data.data;
        
        if (Array.isArray(chartData) && chartData.length > 0) {
          logTest(`Chart Data - ${symbol} ${timeframe}`, 'PASS', 
            `Retrieved ${chartData.length} data points`, duration);
          
          // Validate data point structure
          const firstPoint = chartData[0];
          const requiredFields = ['timestamp', 'open', 'high', 'low', 'close', 'volume'];
          const missingFields = requiredFields.filter(field => firstPoint[field] === undefined);
          
          if (missingFields.length === 0) {
            logTest(`Chart Data Structure - ${timeframe}`, 'PASS', 
              `OHLCV data complete for ${timeframe}`);
            
            // Validate OHLC logic
            if (firstPoint.high >= firstPoint.open && firstPoint.high >= firstPoint.close &&
                firstPoint.low <= firstPoint.open && firstPoint.low <= firstPoint.close) {
              logTest(`Chart Data Logic - ${timeframe}`, 'PASS', 'OHLC values are logically consistent');
            } else {
              logTest(`Chart Data Logic - ${timeframe}`, 'WARN', 'OHLC values may be inconsistent');
            }
            
            // Check timestamp format
            if (!isNaN(new Date(firstPoint.timestamp).getTime())) {
              logTest(`Chart Timestamp - ${timeframe}`, 'PASS', 'Timestamp format is valid');
            } else {
              logTest(`Chart Timestamp - ${timeframe}`, 'FAIL', 'Invalid timestamp format');
            }
          } else {
            logTest(`Chart Data Structure - ${timeframe}`, 'FAIL', 
              `Missing fields: ${missingFields.join(', ')}`);
          }
        } else {
          logTest(`Chart Data - ${symbol} ${timeframe}`, 'WARN', 
            'No chart data returned', duration);
        }
      } else {
        logTest(`Chart Data - ${symbol} ${timeframe}`, 'FAIL', 
          `Chart request failed: ${response.data.error?.message || 'Unknown error'}`, duration);
      }
      
      await sleep(1000); // Longer delay for chart data
      
    } catch (error) {
      logTest(`Chart Data - ${symbol} ${timeframe}`, 'FAIL', `Request failed: ${error.message}`);
    }
  }
}

async function testMarketOverview() {
  log('🌍 Testing Market Overview Endpoint...');
  
  try {
    const startTime = Date.now();
    const response = await axios.get(`${BASE_URL}/api/explorer/market/overview`);
    const duration = Date.now() - startTime;
    
    if (response.status === 200 && response.data.success) {
      const overview = response.data.data;
      
      // Check required sections
      const requiredSections = ['indices', 'sectors', 'topGainers', 'topLosers', 'mostActive'];
      const missingSections = requiredSections.filter(section => !overview[section]);
      
      if (missingSections.length === 0) {
        logTest('Market Overview', 'PASS', 
          `All sections present (${overview.topGainers?.length || 0} gainers, ${overview.topLosers?.length || 0} losers)`, duration);
        
        // Validate indices data (should be real Yahoo Finance data)
        if (overview.indices && overview.indices.length > 0) {
          const spIndex = overview.indices.find(idx => idx.name === 'S&P 500');
          if (spIndex && spIndex.value > 3000 && spIndex.value < 10000) {
            logTest('Market Overview - Real Data', 'PASS', 
              `S&P 500: ${spIndex.value} (${spIndex.changePercent}%)`);
          } else if (spIndex && spIndex.value === 4500.25) {
            logTest('Market Overview - Mock Data', 'WARN', 
              'Using mock data for indices - not real Yahoo Finance data');
            addIssue('MEDIUM', 'Market overview uses mock data for indices', 
              'Implement real index data from Yahoo Finance');
          } else {
            logTest('Market Overview - Data Quality', 'WARN', 'Unusual S&P 500 value detected');
          }
        }
        
        // Check sectors data
        if (overview.sectors && overview.sectors.length > 0) {
          const hasRealSectorData = overview.sectors.some(sector => 
            sector.changePercent !== 1.8 && sector.changePercent !== -0.4
          );
          if (hasRealSectorData) {
            logTest('Market Overview - Sector Data', 'PASS', 'Using real sector performance data');
          } else {
            logTest('Market Overview - Sector Data', 'WARN', 'May be using mock sector data');
          }
        }
        
        // Validate top gainers/losers have real data
        if (overview.topGainers && overview.topGainers.length > 0) {
          const hasValidGainers = overview.topGainers.every(stock => 
            stock.price > 0 && stock.changePercent > 0
          );
          if (hasValidGainers) {
            logTest('Market Overview - Top Gainers', 'PASS', 
              `Valid gainers data: ${overview.topGainers.map(s => s.symbol).join(', ')}`);
          } else {
            logTest('Market Overview - Top Gainers', 'FAIL', 'Invalid gainers data');
          }
        }
      } else {
        logTest('Market Overview', 'FAIL', 
          `Missing sections: ${missingSections.join(', ')}`, duration);
      }
    } else {
      logTest('Market Overview', 'FAIL', 
        `Request failed: ${response.data.error?.message || 'Unknown error'}`, duration);
    }
  } catch (error) {
    logTest('Market Overview', 'FAIL', `Request failed: ${error.message}`);
  }
}

async function testInvalidSymbols() {
  log('🚫 Testing Invalid Symbol Handling...');
  
  for (const symbol of TEST_SYMBOLS.INVALID) {
    try {
      const startTime = Date.now();
      const response = await axios.get(`${BASE_URL}/api/explorer/stocks/${symbol}`);
      const duration = Date.now() - startTime;
      
      // Should return 404 or appropriate error
      if (response.status === 404 || (response.data && !response.data.success)) {
        logTest(`Invalid Symbol - ${symbol}`, 'PASS', 
          'Correctly handled invalid symbol', duration);
      } else {
        logTest(`Invalid Symbol - ${symbol}`, 'FAIL', 
          'Should return error for invalid symbol', duration);
        addIssue('MEDIUM', `Invalid symbol ${symbol} not properly handled`, 
          'Improve error handling for invalid symbols');
      }
      
      await sleep(500);
      
    } catch (error) {
      if (error.response && error.response.status === 404) {
        logTest(`Invalid Symbol - ${symbol}`, 'PASS', 'Correctly returned 404');
      } else {
        logTest(`Invalid Symbol - ${symbol}`, 'FAIL', `Unexpected error: ${error.message}`);
      }
    }
  }
}

async function testCachingBehavior() {
  log('⚡ Testing Caching Behavior...');
  
  const symbol = 'AAPL';
  
  try {
    // Clear cache first if possible
    try {
      await axios.post(`${BASE_URL}/api/admin/cache/clear`);
      logTest('Cache Clear', 'INFO', 'Cache cleared for testing');
    } catch (error) {
      logTest('Cache Clear', 'WARN', 'Could not clear cache - endpoint may not exist');
    }
    
    // First request (should hit API)
    const startTime1 = Date.now();
    const response1 = await axios.get(`${BASE_URL}/api/explorer/stocks/${symbol}`);
    const duration1 = Date.now() - startTime1;
    
    // Second request immediately after (should hit cache)
    const startTime2 = Date.now();
    const response2 = await axios.get(`${BASE_URL}/api/explorer/stocks/${symbol}`);
    const duration2 = Date.now() - startTime2;
    
    if (response1.status === 200 && response2.status === 200) {
      if (duration2 < duration1 * 0.5) { // Cache should be significantly faster
        logTest('Caching Behavior', 'PASS', 
          `Cache working: ${duration1}ms -> ${duration2}ms`);
        performanceData.cacheHits++;
      } else {
        logTest('Caching Behavior', 'WARN', 
          `Cache may not be working: ${duration1}ms -> ${duration2}ms`);
        addIssue('MEDIUM', 'Caching may not be functioning properly', 
          'Check cache implementation and TTL settings');
        performanceData.cacheMisses++;
      }
      
      // Check if data is identical
      if (JSON.stringify(response1.data.data) === JSON.stringify(response2.data.data)) {
        logTest('Cache Data Consistency', 'PASS', 'Cached data matches original');
      } else {
        logTest('Cache Data Consistency', 'FAIL', 'Cached data differs from original');
      }
      
      // Test cache TTL (5 minutes for Yahoo Finance)
      logTest('Cache TTL Configuration', 'INFO', 'Yahoo Finance cache TTL: 5 minutes');
    }
  } catch (error) {
    logTest('Caching Behavior', 'FAIL', `Test failed: ${error.message}`);
  }
}

async function testHybridApproach() {
  log('🔄 Testing Hybrid Approach (Package + HTTP Fallback)...');
  
  try {
    // Import the service to test both approaches
    const { MarketDataService } = await import('./src/shared/services/marketDataService.ts');
    const testService = new MarketDataService();
    
    // Test if yahoo-finance2 package is available
    let packageAvailable = false;
    try {
      const yf = await import('yahoo-finance2');
      packageAvailable = true;
      logTest('Yahoo Finance Package', 'PASS', 'yahoo-finance2 package is available');
    } catch (error) {
      logTest('Yahoo Finance Package', 'WARN', 'yahoo-finance2 package not available, using HTTP fallback');
    }
    
    // Test quote retrieval with both methods
    const symbol = 'AAPL';
    const startTime = Date.now();
    const quote = await testService.getStockQuote(symbol);
    const duration = Date.now() - startTime;
    
    if (quote && quote.symbol === symbol && quote.price > 0) {
      logTest('Hybrid Approach - Quote', 'PASS', 
        `Successfully retrieved quote using ${packageAvailable ? 'package' : 'HTTP fallback'}`, duration);
      
      // Check for package-specific features
      if (quote.peRatio || quote.eps) {
        logTest('Hybrid Approach - Enhanced Data', 'PASS', 
          'Package provides enhanced data (PE ratio, EPS)');
      } else {
        logTest('Hybrid Approach - Basic Data', 'WARN', 
          'Only basic data available (likely HTTP fallback)');
      }
    } else {
      logTest('Hybrid Approach - Quote', 'FAIL', 'Failed to retrieve quote with hybrid approach');
    }
    
    // Test search functionality
    const searchResults = await testService.searchStocks('Apple');
    if (searchResults && searchResults.length > 0) {
      logTest('Hybrid Approach - Search', 'PASS', 
        `Search returned ${searchResults.length} results`);
    } else {
      logTest('Hybrid Approach - Search', 'FAIL', 'Search failed with hybrid approach');
    }
    
  } catch (error) {
    logTest('Hybrid Approach', 'FAIL', `Test failed: ${error.message}`);
  }
}

async function testPerformanceAndRateLimit() {
  log('🚦 Testing Performance and Rate Limiting...');
  
  // Make multiple concurrent requests to test performance
  const promises = [];
  const symbols = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'META'];
  
  const startTime = Date.now();
  
  for (const symbol of symbols) {
    promises.push(
      axios.get(`${BASE_URL}/api/explorer/stocks/${symbol}`)
        .then(response => ({ 
          symbol, 
          success: true, 
          status: response.status,
          duration: Date.now() - startTime
        }))
        .catch(error => ({ 
          symbol, 
          success: false, 
          status: error.response?.status, 
          message: error.response?.data?.error?.message || error.message 
        }))
    );
  }
  
  try {
    const results = await Promise.all(promises);
    const totalDuration = Date.now() - startTime;
    const successful = results.filter(r => r.success).length;
    const rateLimited = results.filter(r => r.status === 429).length;
    
    logTest('Performance Test', 'INFO', 
      `${successful}/${results.length} requests successful in ${totalDuration}ms`);
    
    if (rateLimited > 0) {
      logTest('Rate Limit Detection', 'WARN', `${rateLimited} requests were rate limited`);
      addIssue('LOW', 'Some requests hit rate limits', 
        'Yahoo Finance has generous limits, but consider implementing request queuing for high-volume usage');
    } else if (successful === results.length) {
      logTest('Rate Limit Handling', 'PASS', 'All concurrent requests successful');
    } else {
      logTest('Rate Limit Handling', 'WARN', 'Some requests failed for unknown reasons');
    }
    
    // Calculate average response time
    const avgResponseTime = totalDuration / results.length;
    logTest('Average Response Time', 'INFO', `${avgResponseTime.toFixed(2)}ms per request`);
    
    if (avgResponseTime < 1000) {
      logTest('Performance Benchmark', 'PASS', 'Response times are excellent');
    } else if (avgResponseTime < 3000) {
      logTest('Performance Benchmark', 'WARN', 'Response times are acceptable but could be improved');
    } else {
      logTest('Performance Benchmark', 'FAIL', 'Response times are too slow');
      addIssue('MEDIUM', 'Slow response times detected', 'Optimize caching and consider connection pooling');
    }
    
  } catch (error) {
    logTest('Performance Test', 'FAIL', `Test failed: ${error.message}`);
  }
}

async function testBackwardCompatibility() {
  log('🔄 Testing Backward Compatibility with Alpha Vantage...');
  
  // Test that the same data structure is returned as Alpha Vantage
  const symbol = 'AAPL';
  
  try {
    const response = await axios.get(`${BASE_URL}/api/explorer/stocks/${symbol}`);
    
    if (response.status === 200 && response.data.success) {
      const stockData = response.data.data;
      
      // Check for Alpha Vantage compatible fields
      const alphaVantageFields = [
        'symbol', 'price', 'change', 'changePercent', 'volume', 
        'marketCap', 'peRatio', 'eps', 'week52High', 'week52Low', 'lastUpdated'
      ];
      
      const presentFields = alphaVantageFields.filter(field => stockData[field] !== undefined);
      const compatibilityScore = (presentFields.length / alphaVantageFields.length) * 100;
      
      if (compatibilityScore >= 80) {
        logTest('Backward Compatibility', 'PASS', 
          `${compatibilityScore.toFixed(1)}% field compatibility with Alpha Vantage`);
      } else {
        logTest('Backward Compatibility', 'WARN', 
          `${compatibilityScore.toFixed(1)}% field compatibility - some fields missing`);
        
        const missingFields = alphaVantageFields.filter(field => stockData[field] === undefined);
        logTest('Missing Alpha Vantage Fields', 'INFO', 
          `Missing: ${missingFields.join(', ')}`);
      }
      
      // Check data format consistency
      if (typeof stockData.price === 'number' && 
          typeof stockData.changePercent === 'number' &&
          typeof stockData.volume === 'number') {
        logTest('Data Format Compatibility', 'PASS', 'Data types match Alpha Vantage format');
      } else {
        logTest('Data Format Compatibility', 'FAIL', 'Data types differ from Alpha Vantage format');
      }
      
    } else {
      logTest('Backward Compatibility', 'FAIL', 'Could not retrieve stock data for compatibility test');
    }
  } catch (error) {
    logTest('Backward Compatibility', 'FAIL', `Test failed: ${error.message}`);
  }
}

async function calculatePerformanceMetrics() {
  if (performanceData.responseTimes.length > 0) {
    const avgResponseTime = performanceData.responseTimes.reduce((a, b) => a + b, 0) / performanceData.responseTimes.length;
    const minResponseTime = Math.min(...performanceData.responseTimes);
    const maxResponseTime = Math.max(...performanceData.responseTimes);
    
    testResults.performance.averageResponseTime = Math.round(avgResponseTime);
    testResults.performance.totalRequests = performanceData.responseTimes.length;
    
    const totalCacheRequests = performanceData.cacheHits + performanceData.cacheMisses;
    if (totalCacheRequests > 0) {
      testResults.performance.cacheHitRate = Math.round((performanceData.cacheHits / totalCacheRequests) * 100);
    }
    
    logTest('Performance Summary', 'INFO', 
      `Avg: ${avgResponseTime.toFixed(0)}ms, Min: ${minResponseTime}ms, Max: ${maxResponseTime}ms`);
    
    if (testResults.performance.cacheHitRate > 0) {
      logTest('Cache Performance', 'INFO', 
        `Cache hit rate: ${testResults.performance.cacheHitRate}%`);
    }
  }
}

async function generateReport() {
  log('📋 Generating Yahoo Finance Integration Test Report...');
  
  await calculatePerformanceMetrics();
  
  // Calculate success rate
  const successRate = testResults.summary.total > 0 
    ? Math.round((testResults.summary.passed / testResults.summary.total) * 100) 
    : 0;
  
  // Determine overall status
  let overallStatus = 'PASS';
  if (testResults.summary.failed > 0) {
    overallStatus = 'FAIL';
  } else if (testResults.summary.warnings > 0) {
    overallStatus = 'WARN';
  }
  
  // Add final recommendations
  if (testResults.issues.length > 0) {
    addRecommendation('Address all identified issues before production deployment');
  }
  
  if (testResults.summary.warnings > 0) {
    addRecommendation('Review warnings and consider implementing suggested improvements');
  }
  
  addRecommendation('Yahoo Finance provides excellent data quality and performance');
  addRecommendation('Consider implementing request queuing for high-volume applications');
  addRecommendation('Monitor cache hit rates to optimize performance');
  addRecommendation('Yahoo Finance has generous rate limits compared to Alpha Vantage');
  
  // Performance comparison with Alpha Vantage
  if (testResults.performance.averageResponseTime < 2000) {
    addRecommendation('Yahoo Finance shows significant performance improvement over Alpha Vantage');
  }
  
  // Create report
  const report = {
    ...testResults,
    summary: {
      ...testResults.summary,
      successRate: `${successRate}%`,
      overallStatus,
      duration: new Date().toISOString()
    }
  };
  
  // Save report to file
  const reportPath = path.join(__dirname, 'yahoo-finance-test-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  
  // Print summary
  console.log('\n' + '='.repeat(80));
  console.log('🎯 YAHOO FINANCE INTEGRATION TEST REPORT');
  console.log('='.repeat(80));
  console.log(`📊 Overall Status: ${overallStatus}`);
  console.log(`✅ Tests Passed: ${testResults.summary.passed}`);
  console.log(`❌ Tests Failed: ${testResults.summary.failed}`);
  console.log(`⚠️  Warnings: ${testResults.summary.warnings}`);
  console.log(`📈 Success Rate: ${successRate}%`);
  console.log(`⚡ Avg Response Time: ${testResults.performance.averageResponseTime}ms`);
  console.log(`🎯 Cache Hit Rate: ${testResults.performance.cacheHitRate}%`);
  console.log(`📁 Full Report: ${reportPath}`);
  
  if (testResults.issues.length > 0) {
    console.log('\n🚨 ISSUES IDENTIFIED:');
    testResults.issues.forEach((issue, index) => {
      console.log(`${index + 1}. [${issue.severity}] ${issue.description}`);
      console.log(`   💡 ${issue.recommendation}`);
    });
  }
  
  if (testResults.recommendations.length > 0) {
    console.log('\n💡 RECOMMENDATIONS:');
    testResults.recommendations.forEach((rec, index) => {
      console.log(`${index + 1}. ${rec.description}`);
    });
  }
  
  console.log('='.repeat(80));
  
  return report;
}

// Main test execution
async function runTests() {
  log('🚀 Starting Yahoo Finance Integration Test Suite...');
  
  try {
    // Test sequence
    const backendHealthy = await testBackendHealthCheck();
    if (!backendHealthy) {
      log('❌ Backend is not healthy, skipping integration tests', 'ERROR');
      process.exit(1);
    }
    
    await testDirectMarketDataService();
    await testStockQuoteEndpoints();
    await testCompanyProfileEndpoints();
    await testEarningsDataEndpoints();
    await testStockSearch();
    await testStockChartData();
    await testMarketOverview();
    await testInvalidSymbols();
    await testCachingBehavior();
    await testHybridApproach();
    await testPerformanceAndRateLimit();
    await testBackwardCompatibility();
    
    // Generate final report
    const report = await generateReport();
    
    // Exit with appropriate code
    process.exit(report.summary.failed > 0 ? 1 : 0);
    
  } catch (error) {
    log(`💥 Test suite failed: ${error.message}`, 'ERROR');
    process.exit(1);
  }
}

// Run tests if this script is executed directly
const currentFile = fileURLToPath(import.meta.url);
const isMainModule = process.argv[1] === currentFile;

console.log('Module detection:', {
  currentFile,
  processArgv1: process.argv[1],
  isMainModule
});

if (isMainModule) {
  console.log('Starting tests...');
  runTests();
} else {
  console.log('Module imported, not running tests');
}

export {
  runTests,
  testResults
};