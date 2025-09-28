import puppeteer from 'puppeteer';
import { logger } from '../utils/logger';
import { AppError, ErrorCode } from '../middleware/errorHandler';

export interface StockAnalysisData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  peRatio?: number;
  eps?: number;
  week52High?: number;
  week52Low?: number;
  analysisContent: string;
  generatedAt: Date;
}

export class PDFService {
  private browser: puppeteer.Browser | null = null;

  async initialize() {
    try {
      this.browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu'
        ]
      });
      logger.info('PDF service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize PDF service', { error });
      throw new AppError(ErrorCode.INTERNAL_SERVER_ERROR, 'PDF service initialization failed', 500);
    }
  }

  async generateStockAnalysisPDF(data: StockAnalysisData): Promise<Buffer> {
    try {
      if (!this.browser) {
        await this.initialize();
      }

      const page = await this.browser!.newPage();
      
      // Set page format
      await page.setViewport({ width: 1200, height: 800 });

      const html = this.generateAnalysisHTML(data);
      
      await page.setContent(html, { 
        waitUntil: 'networkidle0',
        timeout: 30000 
      });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm'
        }
      });

      await page.close();
      
      logger.info('Stock analysis PDF generated successfully', { 
        symbol: data.symbol,
        pdfSize: pdfBuffer.length 
      });

      return pdfBuffer;
    } catch (error) {
      logger.error('Failed to generate stock analysis PDF', { error, symbol: data.symbol });
      throw new AppError(ErrorCode.INTERNAL_SERVER_ERROR, 'PDF generation failed', 500);
    }
  }

  private generateAnalysisHTML(data: StockAnalysisData): string {
    const formatCurrency = (value?: number) => {
      if (value === null || value === undefined) return 'N/A';
      return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const formatMarketCap = (marketCap?: number) => {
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

    const changeColor = data.change >= 0 ? '#10B981' : '#EF4444';
    const changeSymbol = data.change >= 0 ? '+' : '';

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Stock Analysis Report - ${data.symbol}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #ffffff;
        }
        
        .header {
            background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
            color: white;
            padding: 30px;
            text-align: center;
            margin-bottom: 30px;
        }
        
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
            font-weight: 700;
        }
        
        .header .subtitle {
            font-size: 1.2em;
            opacity: 0.9;
        }
        
        .container {
            max-width: 800px;
            margin: 0 auto;
            padding: 0 20px;
        }
        
        .stock-overview {
            background: #f8fafc;
            border: 2px solid #e2e8f0;
            border-radius: 12px;
            padding: 25px;
            margin-bottom: 30px;
        }
        
        .stock-title {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #e2e8f0;
        }
        
        .stock-symbol {
            font-size: 2em;
            font-weight: bold;
            color: #1e40af;
        }
        
        .stock-name {
            font-size: 1.1em;
            color: #64748b;
            margin-top: 5px;
        }
        
        .stock-price {
            text-align: right;
        }
        
        .current-price {
            font-size: 2.2em;
            font-weight: bold;
            color: #1f2937;
        }
        
        .price-change {
            font-size: 1.1em;
            font-weight: 600;
            color: ${changeColor};
            margin-top: 5px;
        }
        
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
            margin-top: 20px;
        }
        
        .metric-item {
            background: white;
            padding: 15px;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
        }
        
        .metric-label {
            font-size: 0.9em;
            color: #64748b;
            margin-bottom: 5px;
        }
        
        .metric-value {
            font-size: 1.3em;
            font-weight: 600;
            color: #1f2937;
        }
        
        .analysis-section {
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 30px;
            margin-bottom: 30px;
        }
        
        .analysis-title {
            font-size: 1.8em;
            color: #1e40af;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 2px solid #e2e8f0;
        }
        
        .analysis-content {
            font-size: 1.1em;
            line-height: 1.8;
            color: #374151;
        }
        
        .analysis-content h1,
        .analysis-content h2,
        .analysis-content h3,
        .analysis-content h4 {
            color: #1e40af;
            margin: 25px 0 15px 0;
            font-weight: 600;
        }
        
        .analysis-content h1 { font-size: 1.5em; }
        .analysis-content h2 { font-size: 1.4em; }
        .analysis-content h3 { font-size: 1.3em; }
        .analysis-content h4 { font-size: 1.2em; }
        
        .analysis-content p {
            margin-bottom: 15px;
        }
        
        .analysis-content ul {
            margin: 15px 0;
            padding-left: 25px;
        }
        
        .analysis-content li {
            margin-bottom: 8px;
        }
        
        .analysis-content strong {
            font-weight: 600;
            color: #1f2937;
        }
        
        .analysis-content em {
            font-style: italic;
        }
        
        .footer {
            text-align: center;
            padding: 20px;
            color: #64748b;
            font-size: 0.9em;
            border-top: 1px solid #e2e8f0;
            margin-top: 40px;
        }
        
        .disclaimer {
            background: #fef3c7;
            border: 1px solid #f59e0b;
            border-radius: 8px;
            padding: 20px;
            margin: 30px 0;
            font-size: 0.95em;
            color: #92400e;
        }
        
        .disclaimer strong {
            color: #78350f;
        }
        
        @media print {
            .header {
                -webkit-print-color-adjust: exact;
                color-adjust: exact;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>BeaconWealth AI</h1>
        <div class="subtitle">Stock Analysis Report</div>
    </div>
    
    <div class="container">
        <div class="stock-overview">
            <div class="stock-title">
                <div>
                    <div class="stock-symbol">${data.symbol}</div>
                    <div class="stock-name">${data.name}</div>
                </div>
                <div class="stock-price">
                    <div class="current-price">${formatCurrency(data.price)}</div>
                    <div class="price-change">
                        ${changeSymbol}${formatCurrency(Math.abs(data.change))} (${changeSymbol}${data.changePercent.toFixed(2)}%)
                    </div>
                </div>
            </div>
            
            <div class="metrics-grid">
                <div class="metric-item">
                    <div class="metric-label">Volume</div>
                    <div class="metric-value">${data.volume ? data.volume.toLocaleString() : 'N/A'}</div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">Market Cap</div>
                    <div class="metric-value">${formatMarketCap(data.marketCap)}</div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">P/E Ratio</div>
                    <div class="metric-value">${data.peRatio && data.peRatio > 0 ? data.peRatio.toFixed(2) : 'N/A'}</div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">EPS</div>
                    <div class="metric-value">${data.eps ? formatCurrency(data.eps) : 'N/A'}</div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">52W High</div>
                    <div class="metric-value">${data.week52High ? formatCurrency(data.week52High) : 'N/A'}</div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">52W Low</div>
                    <div class="metric-value">${data.week52Low ? formatCurrency(data.week52Low) : 'N/A'}</div>
                </div>
            </div>
        </div>
        
        <div class="analysis-section">
            <h2 class="analysis-title">AI-Powered Analysis</h2>
            <div class="analysis-content">
                ${this.formatAnalysisContent(data.analysisContent)}
            </div>
        </div>
        
        <div class="disclaimer">
            <strong>Disclaimer:</strong> This analysis is generated by AI and is for educational and informational purposes only. 
            It should not be considered as financial advice. Always consult with qualified financial professionals before making 
            investment decisions. Past performance does not guarantee future results.
        </div>
    </div>
    
    <div class="footer">
        <p>Generated by BeaconWealth AI on ${data.generatedAt.toLocaleDateString()} at ${data.generatedAt.toLocaleTimeString()}</p>
        <p>Powered by Grok AI • BeaconWealth Platform</p>
    </div>
</body>
</html>`;
  }

  private formatAnalysisContent(content: string): string {
    // Log the original content for debugging
    logger.info('Formatting analysis content', {
      contentLength: content.length,
      contentPreview: content.substring(0, 200) + '...'
    });

    // Convert markdown-like formatting to HTML
    let formattedContent = content
      // Convert headers
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      // Convert bold text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // Convert italic text
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // Convert bullet points
      .replace(/^[-*] (.*$)/gm, '<li>$1</li>')
      // Convert numbered lists
      .replace(/^\d+\. (.*$)/gm, '<li>$1</li>')
      // Convert double line breaks to paragraph breaks
      .replace(/\n\n/g, '</p><p>')
      // Convert single line breaks to <br>
      .replace(/\n/g, '<br>');

    // Wrap consecutive list items in ul tags
    formattedContent = formattedContent.replace(/(<li>.*?<\/li>)(\s*<br>\s*<li>.*?<\/li>)*/gs, (match) => {
      const listItems = match.replace(/<br>\s*/g, '');
      return `<ul>${listItems}</ul>`;
    });

    // Wrap content in paragraphs if not already wrapped
    if (!formattedContent.startsWith('<')) {
      formattedContent = `<p>${formattedContent}</p>`;
    }

    // Clean up any empty paragraphs
    formattedContent = formattedContent.replace(/<p><\/p>/g, '');

    logger.info('Formatted analysis content', {
      originalLength: content.length,
      formattedLength: formattedContent.length,
      formattedPreview: formattedContent.substring(0, 200) + '...'
    });

    return formattedContent;
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      logger.info('PDF service cleaned up');
    }
  }
}

export const pdfService = new PDFService();