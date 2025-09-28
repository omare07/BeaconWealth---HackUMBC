import yahooFinance from 'yahoo-finance2';

async function testYahooQuoteSummary() {
  console.log('Testing yahoo-finance2 quoteSummary capabilities...\n');
  
  const testSymbol = 'AAPL';
  
  try {
    console.log('=== Testing Basic Quote ===');
    const basicQuote = await yahooFinance.quote(testSymbol);
    console.log('Basic Quote Keys:', Object.keys(basicQuote));
    console.log('Market Cap:', basicQuote.marketCap);
    console.log('Trailing PE:', basicQuote.trailingPE);
    console.log('Trailing EPS:', basicQuote.trailingEps);
    console.log('Forward PE:', basicQuote.forwardPE);
    console.log('Forward EPS:', basicQuote.forwardEps);
    
    console.log('\n=== Testing quoteSummary with summaryDetail ===');
    const summaryDetail = await yahooFinance.quoteSummary(testSymbol, { 
      modules: ['summaryDetail'] 
    });
    console.log('summaryDetail keys:', Object.keys(summaryDetail.summaryDetail || {}));
    if (summaryDetail.summaryDetail) {
      console.log('Market Cap:', summaryDetail.summaryDetail.marketCap);
      console.log('Trailing PE:', summaryDetail.summaryDetail.trailingPE);
      console.log('Forward PE:', summaryDetail.summaryDetail.forwardPE);
    }
    
    console.log('\n=== Testing quoteSummary with defaultKeyStatistics ===');
    const keyStats = await yahooFinance.quoteSummary(testSymbol, { 
      modules: ['defaultKeyStatistics'] 
    });
    console.log('defaultKeyStatistics keys:', Object.keys(keyStats.defaultKeyStatistics || {}));
    if (keyStats.defaultKeyStatistics) {
      console.log('Trailing EPS:', keyStats.defaultKeyStatistics.trailingEps);
      console.log('Forward EPS:', keyStats.defaultKeyStatistics.forwardEps);
      console.log('Trailing PE:', keyStats.defaultKeyStatistics.trailingPE);
      console.log('Forward PE:', keyStats.defaultKeyStatistics.forwardPE);
      console.log('Market Cap:', keyStats.defaultKeyStatistics.marketCap);
      console.log('Enterprise Value:', keyStats.defaultKeyStatistics.enterpriseValue);
    }
    
    console.log('\n=== Testing quoteSummary with financialData ===');
    const financialData = await yahooFinance.quoteSummary(testSymbol, { 
      modules: ['financialData'] 
    });
    console.log('financialData keys:', Object.keys(financialData.financialData || {}));
    if (financialData.financialData) {
      console.log('Current Price:', financialData.financialData.currentPrice);
      console.log('Target High Price:', financialData.financialData.targetHighPrice);
      console.log('Target Low Price:', financialData.financialData.targetLowPrice);
      console.log('Target Mean Price:', financialData.financialData.targetMeanPrice);
      console.log('Revenue Per Share:', financialData.financialData.revenuePerShare);
    }
    
    console.log('\n=== Testing quoteSummary with multiple modules ===');
    const multiModule = await yahooFinance.quoteSummary(testSymbol, { 
      modules: ['summaryDetail', 'defaultKeyStatistics', 'financialData'] 
    });
    
    console.log('Available modules:', Object.keys(multiModule));
    
    // Extract the key financial metrics we need
    const marketCap = multiModule.summaryDetail?.marketCap || 
                     multiModule.defaultKeyStatistics?.marketCap;
    const eps = multiModule.defaultKeyStatistics?.trailingEps;
    const peRatio = multiModule.summaryDetail?.trailingPE || 
                   multiModule.defaultKeyStatistics?.trailingPE;
    
    console.log('\n=== Extracted Key Metrics ===');
    console.log('Market Cap:', marketCap);
    console.log('EPS (Trailing):', eps);
    console.log('P/E Ratio (Trailing):', peRatio);
    
  } catch (error) {
    console.error('Error testing yahoo-finance2:', error.message);
    console.error('Full error:', error);
  }
}

testYahooQuoteSummary().catch(console.error);