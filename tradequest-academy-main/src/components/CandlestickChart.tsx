import { useEffect, useRef, useState } from 'react';
import { Candle } from '@/types/trading';

interface CandlestickChartProps {
  candles: Candle[];
  revealCandles?: Candle[];
  isRevealing?: boolean;
  showIndicators?: boolean;
  tpLevel?: number | null;
  slLevel?: number | null;
  entryPrice?: number | null;
}

export function CandlestickChart({ 
  candles, 
  revealCandles = [], 
  isRevealing = false,
  showIndicators = false,
  tpLevel = null,
  slLevel = null,
  entryPrice = null,
}: CandlestickChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealedCount, setRevealedCount] = useState(0);
  
  const allCandles = [...candles, ...revealCandles.slice(0, revealedCount)];
  
  useEffect(() => {
    if (isRevealing && revealedCount < revealCandles.length) {
      const timer = setTimeout(() => {
        setRevealedCount(prev => prev + 1);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isRevealing, revealedCount, revealCandles.length]);
  
  useEffect(() => {
    if (!isRevealing) {
      setRevealedCount(0);
    }
  }, [isRevealing]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || allCandles.length === 0) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    const width = rect.width;
    const height = rect.height;
    const padding = { top: 30, right: 20, bottom: 30, left: 50 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    
    // Calculate price range with 50% extra margin for breathing room
    const prices = allCandles.flatMap(c => [c.high, c.low]);
    const minPriceRaw = Math.min(...prices);
    const maxPriceRaw = Math.max(...prices);
    const priceRangeRaw = maxPriceRaw - minPriceRaw;
    const margin = priceRangeRaw * 0.5; // 50% margin each side
    const minPrice = minPriceRaw - margin;
    const maxPrice = maxPriceRaw + margin;
    const priceRange = maxPrice - minPrice;
    
    // Clear canvas
    ctx.fillStyle = 'hsl(222, 47%, 8%)';
    ctx.fillRect(0, 0, width, height);
    
    // Draw grid lines
    ctx.strokeStyle = 'hsl(222, 30%, 15%)';
    ctx.lineWidth = 1;
    
    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (chartHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
      
      // Price labels
      const price = maxPrice - (priceRange / 5) * i;
      ctx.fillStyle = 'hsl(215, 20%, 55%)';
      ctx.font = '10px Nunito';
      ctx.textAlign = 'right';
      ctx.fillText(price.toFixed(1), padding.left - 6, y + 3);
    }
    
    // Draw support/resistance lines when indicators are shown
    if (showIndicators && candles.length > 0) {
      const candlePrices = candles.map(c => ({ high: c.high, low: c.low, close: c.close }));
      const avgLow = candlePrices.reduce((sum, p) => sum + p.low, 0) / candlePrices.length;
      const avgHigh = candlePrices.reduce((sum, p) => sum + p.high, 0) / candlePrices.length;
      
      // Support line
      const supportY = padding.top + ((maxPrice - avgLow * 0.98) / priceRange) * chartHeight;
      ctx.strokeStyle = 'hsl(142, 76%, 45%)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(padding.left, supportY);
      ctx.lineTo(width - padding.right, supportY);
      ctx.stroke();
      
      // Resistance line  
      const resistanceY = padding.top + ((maxPrice - avgHigh * 1.02) / priceRange) * chartHeight;
      ctx.strokeStyle = 'hsl(0, 72%, 51%)';
      ctx.beginPath();
      ctx.moveTo(padding.left, resistanceY);
      ctx.lineTo(width - padding.right, resistanceY);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    
    // Draw TP/SL lines if set
    if (tpLevel !== null) {
      const tpY = padding.top + ((maxPrice - tpLevel) / priceRange) * chartHeight;
      ctx.strokeStyle = 'hsl(142, 76%, 45%)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(padding.left, tpY);
      ctx.lineTo(width - padding.right, tpY);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // TP label
      ctx.fillStyle = 'hsl(142, 76%, 45%)';
      ctx.font = 'bold 11px Nunito';
      ctx.textAlign = 'right';
      ctx.fillText('TP', width - padding.right + 18, tpY + 4);
    }
    
    if (slLevel !== null) {
      const slY = padding.top + ((maxPrice - slLevel) / priceRange) * chartHeight;
      ctx.strokeStyle = 'hsl(0, 72%, 51%)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(padding.left, slY);
      ctx.lineTo(width - padding.right, slY);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // SL label
      ctx.fillStyle = 'hsl(0, 72%, 51%)';
      ctx.font = 'bold 11px Nunito';
      ctx.textAlign = 'right';
      ctx.fillText('SL', width - padding.right + 18, slY + 4);
    }
    
    if (entryPrice !== null) {
      const entryY = padding.top + ((maxPrice - entryPrice) / priceRange) * chartHeight;
      ctx.strokeStyle = 'hsl(45, 100%, 60%)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(padding.left, entryY);
      ctx.lineTo(width - padding.right, entryY);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    
    // Calculate candle width
    const totalSlots = 90;
    const candleWidth = chartWidth / totalSlots;
    const candleBodyWidth = candleWidth * 0.65;
    const candleGap = candleWidth * 0.175;
    
    // Draw candles
    allCandles.forEach((candle, i) => {
      const x = padding.left + candleGap + i * candleWidth;
      const isBullish = candle.close >= candle.open;
      
      const bodyColor = isBullish ? 'hsl(142, 76%, 45%)' : 'hsl(0, 72%, 51%)';
      const wickColor = isBullish ? 'hsl(142, 76%, 35%)' : 'hsl(0, 72%, 41%)';
      
      // Convert prices to y coordinates
      const highY = padding.top + ((maxPrice - candle.high) / priceRange) * chartHeight;
      const lowY = padding.top + ((maxPrice - candle.low) / priceRange) * chartHeight;
      const openY = padding.top + ((maxPrice - candle.open) / priceRange) * chartHeight;
      const closeY = padding.top + ((maxPrice - candle.close) / priceRange) * chartHeight;
      
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.max(Math.abs(closeY - openY), 1);
      
      // Draw wick
      ctx.strokeStyle = wickColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + candleBodyWidth / 2, highY);
      ctx.lineTo(x + candleBodyWidth / 2, lowY);
      ctx.stroke();
      
      // Draw body with rounded corners
      ctx.fillStyle = bodyColor;
      const radius = Math.min(3, candleBodyWidth / 4);
      roundRect(ctx, x, bodyTop, candleBodyWidth, bodyHeight, radius);
      ctx.fill();
      
      // Add glow effect for revealed candles
      if (i >= candles.length) {
        ctx.shadowColor = bodyColor;
        ctx.shadowBlur = 8;
        roundRect(ctx, x, bodyTop, candleBodyWidth, bodyHeight, radius);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });
    
  }, [allCandles, candles.length, showIndicators, tpLevel, slLevel, entryPrice]);
  
  return (
    <div className="relative w-full h-40 md:h-48 rounded-2xl overflow-hidden bg-chart-bg border border-border/50">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ display: 'block' }}
      />
    </div>
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
