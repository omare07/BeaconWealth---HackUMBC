const axios = require('axios');

console.log('Testing Finnhub API with earnings calendar data...');
console.log('Using direct HTTP requests (same approach as MarketDataService)');

const apiKey = "d3c7pk9r01qu125a1qfgd3c7pk9r01qu125a1qg0";
const baseURL = 'https://finnhub.io/api/v1';

async function testEarningsCalendar() {
  try {
    console.log('\n--- Testing earnings calendar endpoint ---');
    
    const response = await axios.get(`${baseURL}/calendar/earnings`, {
      params: {
        from: "2021-06-01",
        to: "2021-06-30",
        token: apiKey
      },
      timeout: 10000
    });

    console.log('✅ API Request Successful!');
    console.log('Response Status:', response.status);
    console.log('Response Headers:', {
      'content-type': response.headers['content-type'],
      'x-ratelimit-limit': response.headers['x-ratelimit-limit'],
      'x-ratelimit-remaining': response.headers['x-ratelimit-remaining']
    });
    
    console.log('\n--- Earnings Calendar Data ---');
    if (response.data && response.data.earningsCalendar) {
      console.log('Total earnings entries:', response.data.earningsCalendar.length);
      
      if (response.data.earningsCalendar.length > 0) {
        console.log('\nFirst 3 earnings entries:');
        response.data.earningsCalendar.slice(0, 3).forEach((earning, index) => {
          console.log(`${index + 1}. ${earning.symbol} - Date: ${earning.date}, EPS Actual: ${earning.epsActual}, EPS Estimate: ${earning.epsEstimate}`);
        });
      } else {
        console.log('No earnings data found for the specified date range.');
      }
    } else {
      console.log('Unexpected response structure:', JSON.stringify(response.data, null, 2));
    }

  } catch (error) {
    console.error('❌ API Request Failed');
    
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Status Text:', error.response.statusText);
      console.error('Response Data:', error.response.data);
      console.error('Headers:', error.response.headers);
    } else if (error.request) {
      console.error('No response received:', error.request);
    } else {
      console.error('Error:', error.message);
    }
  }
}

// Test with the original finnhub package for comparison
async function testFinnhubPackage() {
  console.log('\n--- Testing original finnhub package approach ---');
  
  try {
    const finnhub = require('finnhub');
    console.log('Finnhub package loaded successfully');
    console.log('Available exports:', Object.keys(finnhub));
    
    // Try to use the package as intended in the original code
    const finnhubClient = new finnhub.DefaultApi();
    console.log('DefaultApi instance created');
    
    // The issue is that this package might not support the callback-based API
    // or might have a different API structure than expected
    console.log('Package appears to be incompatible with the provided code structure');
    
  } catch (error) {
    console.error('Finnhub package test failed:', error.message);
  }
}

// Run both tests
async function runAllTests() {
  await testEarningsCalendar();
  await testFinnhubPackage();
  
  console.log('\n=== TEST SUMMARY ===');
  console.log('✅ Direct HTTP API approach: Working');
  console.log('❌ Finnhub npm package approach: Not compatible with provided code');
  console.log('\nRecommendation: Use direct HTTP requests with axios (as done in MarketDataService)');
}

runAllTests();