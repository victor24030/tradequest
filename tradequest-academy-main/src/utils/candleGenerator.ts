import { Candle } from '@/types/trading';

// Generate a realistic price movement with varied candle sizes and price ranges
export function generateCandlePattern(
  basePrice: number,
  numCandles: number,
  pattern: 'support' | 'resistance' | 'breakout' | 'trend_up' | 'trend_down'
): Candle[] {
  const candles: Candle[] = [];
  
  // Randomize base price between 20 and 500 for variety
  const actualBasePrice = 20 + Math.random() * 480;
  let currentPrice = actualBasePrice;
  
  const supportLevel = actualBasePrice * 0.92;
  const resistanceLevel = actualBasePrice * 1.08;
  
  for (let i = 0; i < numCandles; i++) {
    // Varied volatility - sometimes small candles, sometimes big
    const volatilityBase = 0.002 + Math.random() * 0.008;
    const volatilitySpike = Math.random() > 0.85 ? 2 : 1; // Occasional larger moves
    const volatility = volatilityBase * volatilitySpike;
    
    let direction = Math.random() > 0.5 ? 1 : -1;
    
    // Apply pattern logic with more randomness
    switch (pattern) {
      case 'support':
        if (currentPrice <= supportLevel * 1.03) {
          direction = Math.random() > 0.2 ? 1 : -1; // 80% chance bounce
        } else if (currentPrice > actualBasePrice) {
          direction = Math.random() > 0.4 ? -1 : 1;
        }
        break;
      case 'resistance':
        if (currentPrice >= resistanceLevel * 0.97) {
          direction = Math.random() > 0.2 ? -1 : 1; // 80% chance rejection
        } else if (currentPrice < actualBasePrice) {
          direction = Math.random() > 0.4 ? 1 : -1;
        }
        break;
      case 'breakout':
        if (i > numCandles * 0.7) {
          direction = Math.random() > 0.3 ? 1 : -1;
        }
        break;
      case 'trend_up':
        direction = Math.random() > 0.4 ? 1 : -1;
        break;
      case 'trend_down':
        direction = Math.random() > 0.6 ? 1 : -1;
        break;
    }
    
    const priceChange = currentPrice * volatility * direction;
    const open = currentPrice;
    const close = currentPrice + priceChange;
    
    // Varied wick sizes - sometimes doji, sometimes long wicks, sometimes short
    const wickStyle = Math.random();
    let upperWickMult, lowerWickMult;
    
    if (wickStyle < 0.2) {
      // Doji-like - long wicks, small body
      upperWickMult = 1 + Math.random() * 2;
      lowerWickMult = 1 + Math.random() * 2;
    } else if (wickStyle < 0.5) {
      // Normal candle
      upperWickMult = 0.2 + Math.random() * 0.5;
      lowerWickMult = 0.2 + Math.random() * 0.5;
    } else if (wickStyle < 0.7) {
      // Hammer/shooting star
      upperWickMult = Math.random() > 0.5 ? 0.1 : 1.5;
      lowerWickMult = Math.random() > 0.5 ? 1.5 : 0.1;
    } else {
      // Marubozu-like - minimal wicks
      upperWickMult = Math.random() * 0.2;
      lowerWickMult = Math.random() * 0.2;
    }
    
    const bodySize = Math.abs(priceChange);
    const upperWick = Math.max(open, close) + bodySize * upperWickMult * Math.random();
    const lowerWick = Math.min(open, close) - bodySize * lowerWickMult * Math.random();
    
    candles.push({
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(Math.max(upperWick, open, close).toFixed(2)),
      low: parseFloat(Math.min(lowerWick, open, close).toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      timestamp: Date.now() + i * 60000,
    });
    
    currentPrice = close;
  }
  
  return candles;
}

// Generate outcome candles with more randomness
export function generateOutcomeCandles(
  lastCandle: Candle,
  numCandles: number,
  isCorrect: boolean,
  userChoice: 'buy' | 'sell'
): Candle[] {
  const candles: Candle[] = [];
  let currentPrice = lastCandle.close;
  
  const favorableDirection = userChoice === 'buy' ? 1 : -1;
  const actualDirection = isCorrect ? favorableDirection : -favorableDirection;
  
  for (let i = 0; i < numCandles; i++) {
    // Much more varied volatility
    const baseVolatility = 0.002 + Math.random() * 0.006;
    const volatilitySpike = Math.random() > 0.9 ? 1.5 : 1;
    const volatility = baseVolatility * volatilitySpike;
    
    // Add significant randomness while maintaining overall trend
    const trendBias = actualDirection * (0.3 + Math.random() * 0.4);
    const randomFactor = (Math.random() - 0.5) * 0.8; // More random noise
    const combinedDirection = trendBias + randomFactor;
    const direction = combinedDirection > 0 ? 1 : -1;
    
    const priceChange = currentPrice * volatility * direction;
    const open = currentPrice;
    const close = currentPrice + priceChange;
    
    // Varied wick sizes
    const wickStyle = Math.random();
    const wickMult = wickStyle < 0.3 ? 0.1 : wickStyle < 0.7 ? 0.4 : 1;
    
    const bodySize = Math.abs(priceChange);
    const upperWick = Math.max(open, close) + bodySize * wickMult * Math.random();
    const lowerWick = Math.min(open, close) - bodySize * wickMult * Math.random();
    
    candles.push({
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(Math.max(upperWick, open, close).toFixed(2)),
      low: parseFloat(Math.min(lowerWick, open, close).toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      timestamp: lastCandle.timestamp + (i + 1) * 60000,
    });
    
    currentPrice = close;
  }
  
  return candles;
}
