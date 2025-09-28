/**
 * FINNHUB API WORKING SOLUTIONS
 * 
 * This file demonstrates the correct ways to use the Finnhub API
 * after the package structure changes that broke the original code.
 */

const axios = require('axios');

// API Configuration
const FINNHUB_API_KEY = "d3c7pk9r01qu125a1qfgd3c7pk9r01qu125a1qg0";
const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';

console.log('=== FINNHUB API WORKING SOLUTIONS ===\n');

// ============================================================================
// SOLUTION 1: Direct HTTP Requests (RECOMMENDED)
// ============================================================================

/**
 * Solution 1: Direct HTTP Request using Axios
 * This is the most reliable approach and matches what's used in MarketDataService
 */
async function solution1_DirectHTTP() {
  console.log('SOLUTION 1: Direct HTTP Request (RECOMMENDED)');
  console.log('=' .repeat(50));
  
  try {
    console.log('Making direct HTTP request to Finnhub API...');
    
    const response = await axios.get(`${FINNHUB_BASE_URL}/calendar/earnings`, {
      params: {
        from: "2021-06-01",
        to: "2021-06-30",
        token: FINNHUB_API_KEY
      },
      timeout: 10000
    });

    console.log('✅ SUCCESS: Direct HTTP request worked!');
    console.log('Status:', response.status);
    console.log('Rate Limit Remaining:', response.headers['x-ratelimit-remaining']);
    
    if (response.data && response.data.earningsCalendar) {
      console.log('Earnings entries found:', response.data.earningsCalendar.length);
      
      if (response.data.earningsCalendar.length > 0) {
        console.log('Sample entry:', {
          symbol: response.data.earningsCalendar[0].symbol,
          date: response.data.earningsCalendar[0].date,
          epsActual: response.data.earningsCalendar[0].epsActual,
          epsEstimate: response.data.earningsCalendar[0].epsEstimate
        });
      }
    }
    
    return response.data;
    
  } catch (error) {
    console.error('❌ FAILED: Direct HTTP request failed');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Error:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
    throw error;
  }
}

// ============================================================================
// SOLUTION 2: Wrapper Function for Original Code Pattern
// ============================================================================

/**
 * Solution 2: Create a wrapper that mimics the original API
 * This allows existing code to work with minimal changes
 */
function createFinnhubWrapper(apiKey) {
  return {
    earningsCalendar: function(params, callback) {
      console.log('SOLUTION 2: Wrapper Function');
      console.log('=' .repeat(50));
      console.log('Using wrapper to maintain original callback pattern...');
      
      // Convert to direct HTTP request
      axios.get(`${FINNHUB_BASE_URL}/calendar/earnings`, {
        params: {
          from: params.from,
          to: params.to,
          token: apiKey
        },
        timeout: 10000
      })
      .then(response => {
        console.log('✅ SUCCESS: Wrapper function worked!');
        callback(null, response.data, response);
      })
      .catch(error => {
        console.error('❌ FAILED: Wrapper function failed');
        const errorObj = error.response ? error.response.data : error;
        callback(errorObj, null, error.response);
      });
    }
  };
}

// ============================================================================
// SOLUTION 3: Promise-based Modern API
// ============================================================================

/**
 * Solution 3: Modern Promise-based API
 * This provides a clean, modern interface
 */
class ModernFinnhubClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseURL = FINNHUB_BASE_URL;
  }
  
  async earningsCalendar(params) {
    console.log('SOLUTION 3: Modern Promise-based API');
    console.log('=' .repeat(50));
    console.log('Using modern async/await pattern...');
    
    try {
      const response = await axios.get(`${this.baseURL}/calendar/earnings`, {
        params: {
          from: params.from,
          to: params.to,
          token: this.apiKey
        },
        timeout: 10000
      });
      
      console.log('✅ SUCCESS: Modern API worked!');
      return response.data;
      
    } catch (error) {
      console.error('❌ FAILED: Modern API failed');
      throw error;
    }
  }
}

// ============================================================================
// DEMONSTRATION OF ALL SOLUTIONS
// ============================================================================

async function demonstrateAllSolutions() {
  console.log('Testing all working solutions...\n');
  
  // Test Solution 1: Direct HTTP
  try {
    await solution1_DirectHTTP();
    console.log('✅ Solution 1: PASSED\n');
  } catch (error) {
    console.log('❌ Solution 1: FAILED\n');
  }
  
  // Test Solution 2: Wrapper Function
  try {
    const wrapper = createFinnhubWrapper(FINNHUB_API_KEY);
    
    await new Promise((resolve, reject) => {
      wrapper.earningsCalendar(
        { from: "2021-06-01", to: "2021-06-30" },
        (error, data, response) => {
          if (error) {
            reject(error);
          } else {
            resolve(data);
          }
        }
      );
    });
    
    console.log('✅ Solution 2: PASSED\n');
  } catch (error) {
    console.log('❌ Solution 2: FAILED\n');
  }
  
  // Test Solution 3: Modern API
  try {
    const modernClient = new ModernFinnhubClient(FINNHUB_API_KEY);
    await modernClient.earningsCalendar({ from: "2021-06-01", to: "2021-06-30" });
    console.log('✅ Solution 3: PASSED\n');
  } catch (error) {
    console.log('❌ Solution 3: FAILED\n');
  }
}

// ============================================================================
// ORIGINAL CODE COMPARISON
// ============================================================================

function showOriginalVsFixed() {
  console.log('ORIGINAL CODE (BROKEN):');
  console.log('=' .repeat(50));
  console.log(`
// This code fails with: "Cannot read properties of undefined (reading 'instance')"
const finnhub = require('finnhub');
const api_key = finnhub.ApiClient.instance.authentications['api_key']; // ❌ FAILS HERE
api_key.apiKey = "your-api-key";
const finnhubClient = new finnhub.DefaultApi();
finnhubClient.earningsCalendar({"from": "2021-06-01", "to": "2021-06-30"}, callback);
`);

  console.log('\nFIXED CODE (WORKING):');
  console.log('=' .repeat(50));
  console.log(`
// Option 1: Direct HTTP (Recommended)
const axios = require('axios');
const response = await axios.get('https://finnhub.io/api/v1/calendar/earnings', {
  params: { from: "2021-06-01", to: "2021-06-30", token: "your-api-key" }
});

// Option 2: Wrapper Function (Maintains original pattern)
const wrapper = createFinnhubWrapper("your-api-key");
wrapper.earningsCalendar({"from": "2021-06-01", "to": "2021-06-30"}, callback);

// Option 3: Modern Promise-based
const client = new ModernFinnhubClient("your-api-key");
const data = await client.earningsCalendar({"from": "2021-06-01", "to": "2021-06-30"});
`);
}

// ============================================================================
// EXPORT FOR USE IN OTHER FILES
// ============================================================================

module.exports = {
  solution1_DirectHTTP,
  createFinnhubWrapper,
  ModernFinnhubClient,
  FINNHUB_BASE_URL,
  demonstrateAllSolutions,
  showOriginalVsFixed
};

// Run demonstration if this file is executed directly
if (require.main === module) {
  demonstrateAllSolutions()
    .then(() => {
      console.log('\n' + '='.repeat(80));
      showOriginalVsFixed();
      console.log('\n=== ALL TESTS COMPLETE ===');
    })
    .catch(error => {
      console.error('Demonstration failed:', error);
    });
}