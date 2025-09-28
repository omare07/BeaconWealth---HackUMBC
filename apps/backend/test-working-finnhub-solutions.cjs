console.log('=== TESTING WORKING FINNHUB SOLUTIONS ===\n');

const apiKey = "d3c7pk9r01qu125a1qfgd3c7pk9r01qu125a1qg0";

async function runTests() {
  // Solution 1: Try to find the correct way to set API key in current package
  console.log('SOLUTION 1: Current Finnhub Package with Proper API Key Setup');
  console.log('='.repeat(60));

try {
  const finnhub = require('finnhub');
  console.log('✅ Finnhub package loaded');
  
  const finnhubClient = new finnhub.DefaultApi();
  console.log('✅ DefaultApi instance created');
  
  // Let's examine the internal structure to find where to set the API key
  console.log('\nInvestigating API key setup options...');
  
  // Check if there's an apiClient property
  if (finnhubClient.apiClient) {
    console.log('✅ apiClient property found');
    console.log('apiClient type:', typeof finnhubClient.apiClient);
    console.log('apiClient properties:', Object.keys(finnhubClient.apiClient));
    
    // Try to set authentication
    if (finnhubClient.apiClient.authentications) {
      console.log('✅ authentications found on apiClient');
      console.log('Available auth methods:', Object.keys(finnhubClient.apiClient.authentications));
      
      if (finnhubClient.apiClient.authentications.api_key) {
        finnhubClient.apiClient.authentications.api_key.apiKey = apiKey;
        console.log('✅ API key set via apiClient.authentications.api_key');
      }
    }
    
    // Try alternative authentication setup
    if (finnhubClient.apiClient.defaultHeaders) {
      finnhubClient.apiClient.defaultHeaders['X-Finnhub-Token'] = apiKey;
      console.log('✅ API key set via defaultHeaders');
    }
  }
  
  // Try direct property setting
  if (finnhubClient.defaultHeaders) {
    finnhubClient.defaultHeaders['X-Finnhub-Token'] = apiKey;
    console.log('✅ API key set via direct defaultHeaders');
  }
  
  // Test the earnings calendar call
  console.log('\nTesting earningsCalendar call...');
  
  const testPromise = new Promise((resolve, reject) => {
    finnhubClient.earningsCalendar({
      "from": "2021-06-01", 
      "to": "2021-06-30"
    }, (error, data, response) => {
      if (error) {
        console.error('❌ Earnings calendar error:', error.message);
        console.error('Error details:', error);
        reject(error);
      } else {
        console.log('✅ Earnings calendar success!');
        console.log('Data type:', typeof data);
        console.log('Data keys:', data ? Object.keys(data) : 'null');
        if (data && data.earningsCalendar) {
          console.log('Earnings entries found:', data.earningsCalendar.length);
        }
        resolve(data);
      }
    });
  });
  
  // Wait for the callback with timeout
  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Timeout after 10 seconds')), 10000);
  });
  
  await Promise.race([testPromise, timeoutPromise]);
  console.log('✅ Solution 1: SUCCESS - Current package works with proper setup!');
  
} catch (error) {
  console.error('❌ Solution 1 failed:', error.message);
  console.error('This confirms the current package has authentication issues');
}

console.log('\n' + '='.repeat(80) + '\n');

// Solution 2: Direct HTTP Request (Fallback)
console.log('SOLUTION 2: Direct HTTP Request (Proven Working)');
console.log('='.repeat(60));

try {
  const axios = require('axios');
  console.log('✅ Axios loaded');
  
  const baseURL = 'https://finnhub.io/api/v1';
  
  console.log('Making direct HTTP request...');
  const response = await axios.get(`${baseURL}/calendar/earnings`, {
    params: {
      from: "2021-06-01",
      to: "2021-06-30",
      token: apiKey
    },
    timeout: 10000
  });
  
  console.log('✅ Direct HTTP request successful!');
  console.log('Status:', response.status);
  console.log('Data type:', typeof response.data);
  
  if (response.data && response.data.earningsCalendar) {
    console.log('Earnings entries found:', response.data.earningsCalendar.length);
    if (response.data.earningsCalendar.length > 0) {
      console.log('First entry:', {
        symbol: response.data.earningsCalendar[0].symbol,
        date: response.data.earningsCalendar[0].date,
        epsActual: response.data.earningsCalendar[0].epsActual,
        epsEstimate: response.data.earningsCalendar[0].epsEstimate
      });
    }
  }
  
  console.log('✅ Solution 2: SUCCESS - Direct HTTP works perfectly!');
  
} catch (error) {
  console.error('❌ Solution 2 failed:', error.message);
  if (error.response) {
    console.error('Response status:', error.response.status);
    console.error('Response data:', error.response.data);
  }
}

  console.log('\n=== SOLUTIONS TEST COMPLETE ===');
}

// Run the tests
runTests().catch(error => {
  console.error('Test execution failed:', error);
});