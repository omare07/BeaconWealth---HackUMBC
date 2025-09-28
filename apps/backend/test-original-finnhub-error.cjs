console.log('=== TESTING ORIGINAL FINNHUB CODE SNIPPET ===');
console.log('This will reproduce the exact error the user is experiencing\n');

// The user's original problematic code
console.log('Attempting to run the original code snippet...\n');

try {
  console.log('Step 1: Requiring finnhub package...');
  const finnhub = require('finnhub');
  console.log('✅ Finnhub package loaded successfully');
  console.log('Available exports:', Object.keys(finnhub));
  
  console.log('\nStep 2: Attempting to access ApiClient.instance.authentications...');
  
  // This is the problematic line from the user's code
  const api_key = finnhub.ApiClient.instance.authentications['api_key'];
  console.log('✅ ApiClient.instance.authentications accessed successfully');
  
  console.log('\nStep 3: Setting API key...');
  api_key.apiKey = "d3c7pk9r01qu125a1qfgd3c7pk9r01qu125a1qg0";
  console.log('✅ API key set successfully');
  
  console.log('\nStep 4: Creating DefaultApi instance...');
  const finnhubClient = new finnhub.DefaultApi();
  console.log('✅ DefaultApi instance created successfully');
  
  console.log('\nStep 5: Calling earningsCalendar method...');
  finnhubClient.earningsCalendar({"from": "2021-06-01", "to": "2021-06-30"}, (error, data, response) => {
    if (error) {
      console.error('❌ Earnings calendar callback error:', error);
    } else {
      console.log('✅ Earnings calendar data received:', data);
    }
  });
  
  console.log('✅ All steps completed without throwing errors');
  
} catch (error) {
  console.error('\n❌ ERROR CAUGHT:');
  console.error('Error Type:', error.constructor.name);
  console.error('Error Message:', error.message);
  console.error('Error Stack:', error.stack);
  
  // Analyze the specific error
  if (error.message.includes('ApiClient')) {
    console.error('\n🔍 DIAGNOSIS: ApiClient-related error detected');
    console.error('This suggests the finnhub package structure has changed');
  }
  
  if (error.message.includes('authentications')) {
    console.error('\n🔍 DIAGNOSIS: Authentication structure error detected');
    console.error('The authentications property may not exist or be structured differently');
  }
  
  if (error.message.includes('instance')) {
    console.error('\n🔍 DIAGNOSIS: Instance property error detected');
    console.error('The ApiClient.instance pattern may no longer be supported');
  }
}

console.log('\n=== ANALYSIS COMPLETE ===');