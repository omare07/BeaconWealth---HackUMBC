import { marketDataService } from './src/shared/services/marketDataService.js';

async function testCurrentYahooData() {
  console.log('Testing current Yahoo Finance data retrieval...\n');
  
  const testSymbols = ['AAPL', 'MSFT', 'GOOGL'];
  
  for (const symbol of testSymbols) {
    try {
      console.log(`\n=== Testing ${symbol} ===`);
      const quote = await marketDataService.getStockQuote(symbol);
      
      console.log('Current Quote Data:');
      console.log(`Symbol: ${quote.symbol}`);
      console.log(`Price: $${quote.price}`);
      console.log(`Change: ${quote.change} (${quote.changePercent}%)`);
      console.log(`Volume: ${quote.volume?.toLocaleString() || 'N/A'}`);
      console.log(`Market Cap: ${quote.marketCap ? '$' + quote.marketCap.toLocaleString() : 'N/A'}`);
      console.log(`P/E Ratio: ${quote.peRatio || 'N/A'}`);
      console.log(`EPS: ${quote.eps || 'N/A'}`);
      console.log(`52W High: ${quote.week52High || 'N/A'}`);
      console.log(`52W Low: ${quote.week52Low || 'N/A'}`);
      console.log(`Last Updated: ${quote.lastUpdated}`);
      
    } catch (error) {
      console.error(`Error fetching ${symbol}:`, error.message);
    }
  }
  
  // Test if yahoo-finance2 package is working
  console.log('\n=== Package Status ===');
  console.log(`Service Available: ${marketDataService.isAvailable()}`);
  
  // Check cache stats
  const cacheStats = marketDataService.getCacheStats();
  console.log(`Cache Size: ${cacheStats.size}`);
  console.log(`Cache Keys: ${cacheStats.keys.join(', ')}`);
}

testCurrentYahooData().catch(console.error);