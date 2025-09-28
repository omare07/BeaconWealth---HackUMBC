// Test the formatMarketCap function
const formatMarketCap = (marketCap) => {
  if (marketCap === null || marketCap === undefined) return 'N/A';
  if (marketCap === 0) return '$0';
  
  if (marketCap >= 1e12) {
    const value = marketCap / 1e12;
    return `$${value >= 10 ? value.toFixed(0) : value.toFixed(1)}T`;
  } else if (marketCap >= 1e9) {
    const value = marketCap / 1e9;
    return `$${value >= 10 ? value.toFixed(0) : value.toFixed(1)}B`;
  } else if (marketCap >= 1e6) {
    const value = marketCap / 1e6;
    return `$${value >= 10 ? value.toFixed(0) : value.toFixed(1)}M`;
  } else if (marketCap >= 1e3) {
    const value = marketCap / 1e3;
    return `$${value >= 10 ? value.toFixed(0) : value.toFixed(1)}K`;
  } else {
    return `$${marketCap.toLocaleString()}`;
  }
};

// Test cases
const testCases = [
  { input: 3908538000000, expected: "3.9T", description: "Apple market cap" },
  { input: 3800000000000, expected: "3.8T", description: "3.8 trillion" },
  { input: 1440000000000, expected: "1.4T", description: "1.4 trillion" },
  { input: 12500000000000, expected: "13T", description: "12.5 trillion (should round to 13T)" },
  { input: 500000000000, expected: "500.0B", description: "500 billion" },
  { input: 15000000000, expected: "15B", description: "15 billion" },
  { input: 1500000000, expected: "1.5B", description: "1.5 billion" },
  { input: 50000000, expected: "50M", description: "50 million" },
  { input: 5500000, expected: "5.5M", description: "5.5 million" },
];

console.log("Testing formatMarketCap function:");
console.log("=================================");

testCases.forEach(({ input, expected, description }) => {
  const result = formatMarketCap(input);
  const passed = result === expected;
  console.log(`${passed ? '✅' : '❌'} ${description}`);
  console.log(`   Input: ${input.toLocaleString()}`);
  console.log(`   Expected: ${expected}`);
  console.log(`   Got: ${result}`);
  console.log('');
});