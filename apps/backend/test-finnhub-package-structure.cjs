console.log('=== INVESTIGATING CURRENT FINNHUB PACKAGE STRUCTURE ===\n');

try {
  console.log('1. Loading finnhub package...');
  const finnhub = require('finnhub');
  console.log('✅ Package loaded successfully\n');
  
  console.log('2. Available exports:');
  const exports = Object.keys(finnhub);
  exports.forEach(key => {
    console.log(`   - ${key}: ${typeof finnhub[key]}`);
  });
  console.log('');
  
  console.log('3. Investigating DefaultApi...');
  if (finnhub.DefaultApi) {
    console.log('   ✅ DefaultApi exists');
    console.log('   Type:', typeof finnhub.DefaultApi);
    
    try {
      const apiInstance = new finnhub.DefaultApi();
      console.log('   ✅ DefaultApi instance created successfully');
      console.log('   Instance methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(apiInstance)));
      
      // Check if earningsCalendar method exists
      if (typeof apiInstance.earningsCalendar === 'function') {
        console.log('   ✅ earningsCalendar method exists');
        console.log('   Method signature:', apiInstance.earningsCalendar.toString().substring(0, 100) + '...');
      } else {
        console.log('   ❌ earningsCalendar method not found');
      }
      
    } catch (error) {
      console.log('   ❌ Failed to create DefaultApi instance:', error.message);
    }
  } else {
    console.log('   ❌ DefaultApi not found');
  }
  
  console.log('\n4. Checking for ApiClient...');
  if (finnhub.ApiClient) {
    console.log('   ✅ ApiClient exists');
    console.log('   Type:', typeof finnhub.ApiClient);
    
    // Check for instance property
    if (finnhub.ApiClient.instance) {
      console.log('   ✅ ApiClient.instance exists');
      console.log('   Instance type:', typeof finnhub.ApiClient.instance);
      
      if (finnhub.ApiClient.instance.authentications) {
        console.log('   ✅ authentications property exists');
        console.log('   Authentications:', Object.keys(finnhub.ApiClient.instance.authentications));
      } else {
        console.log('   ❌ authentications property not found');
      }
    } else {
      console.log('   ❌ ApiClient.instance not found');
    }
  } else {
    console.log('   ❌ ApiClient not found');
  }
  
  console.log('\n5. Checking package.json for version info...');
  try {
    const packagePath = require.resolve('finnhub/package.json');
    const packageInfo = require(packagePath);
    console.log('   Package version:', packageInfo.version);
    console.log('   Package description:', packageInfo.description);
    console.log('   Package main:', packageInfo.main);
  } catch (error) {
    console.log('   ❌ Could not read package.json:', error.message);
  }
  
  console.log('\n6. Testing alternative initialization patterns...');
  
  // Pattern 1: Direct API key in constructor
  try {
    console.log('   Testing Pattern 1: API key in constructor...');
    const apiWithKey = new finnhub.DefaultApi();
    // Try to set API key directly on instance
    if (apiWithKey.apiClient) {
      console.log('   ✅ apiClient property found on instance');
    }
    console.log('   ✅ Pattern 1 instance created');
  } catch (error) {
    console.log('   ❌ Pattern 1 failed:', error.message);
  }
  
  // Pattern 2: Check for configuration methods
  try {
    console.log('   Testing Pattern 2: Configuration methods...');
    const api = new finnhub.DefaultApi();
    const methods = Object.getOwnPropertyNames(Object.getPrototypeOf(api));
    const configMethods = methods.filter(method => 
      method.toLowerCase().includes('config') || 
      method.toLowerCase().includes('auth') ||
      method.toLowerCase().includes('key')
    );
    if (configMethods.length > 0) {
      console.log('   ✅ Configuration methods found:', configMethods);
    } else {
      console.log('   ❌ No configuration methods found');
    }
  } catch (error) {
    console.log('   ❌ Pattern 2 failed:', error.message);
  }
  
} catch (error) {
  console.error('❌ CRITICAL ERROR:', error.message);
  console.error('Stack:', error.stack);
}

console.log('\n=== INVESTIGATION COMPLETE ===');