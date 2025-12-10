import { useState, useEffect, useRef } from 'react';
import { CandlestickChart } from './CandlestickChart';
import { Exercise, Candle } from '@/types/trading';
import { generateCandlePattern, generateOutcomeCandles } from '@/utils/candleGenerator';
import { TrendingUp, TrendingDown, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuizInterfaceProps {
  exercise: Exercise;
  onAnswer: (isCorrect: boolean) => void;
  exerciseIndex: number;
  totalExercises: number;
}

type Step = 'choice' | 'placement' | 'revealing' | 'result';

export function QuizInterface({ exercise, onAnswer, exerciseIndex, totalExercises }: QuizInterfaceProps) {
  const [candles, setCandles] = useState<Candle[]>([]);
  const [revealCandles, setRevealCandles] = useState<Candle[]>([]);
  const [userAnswer, setUserAnswer] = useState<'buy' | 'sell' | null>(null);
  const [step, setStep] = useState<Step>('choice');
  const [tpLevel, setTpLevel] = useState<number | null>(null);
  const [slLevel, setSlLevel] = useState<number | null>(null);
  const chartContainerRef = useRef<HTMLDivElement>(null);
  
  const lastPrice = candles.length > 0 ? candles[candles.length - 1].close : 100;
  
  useEffect(() => {
    // Generate initial candles based on the exercise
    const patterns: Array<'support' | 'resistance' | 'breakout' | 'trend_up' | 'trend_down'> = 
      ['support', 'resistance', 'breakout', 'trend_up', 'trend_down'];
    const pattern = patterns[exerciseIndex % patterns.length];
    const newCandles = generateCandlePattern(100, 60, pattern);
    setCandles(newCandles);
    setRevealCandles([]);
    setUserAnswer(null);
    setStep('choice');
    setTpLevel(null);
    setSlLevel(null);
  }, [exercise.id, exerciseIndex]);
  
  const handleDirectionChoice = (direction: 'buy' | 'sell') => {
    setUserAnswer(direction);
    setStep('placement');
  };
  
  const handleChartClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (step !== 'placement' || !chartContainerRef.current) return;
    
    const rect = chartContainerRef.current.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const height = rect.height;
    const relativeY = y / height;
    
    // Calculate price based on click position
    const prices = candles.flatMap(c => [c.high, c.low]);
    const minPriceRaw = Math.min(...prices);
    const maxPriceRaw = Math.max(...prices);
    const priceRange = maxPriceRaw - minPriceRaw;
    const margin = priceRange * 0.5;
    const minPrice = minPriceRaw - margin;
    const maxPrice = maxPriceRaw + margin;
    
    const clickedPrice = maxPrice - (relativeY * (maxPrice - minPrice));
    
    // For buy: TP above entry, SL below
    // For sell: TP below entry, SL above
    if (userAnswer === 'buy') {
      if (clickedPrice > lastPrice && !tpLevel) {
        setTpLevel(clickedPrice);
      } else if (clickedPrice < lastPrice && !slLevel) {
        setSlLevel(clickedPrice);
      }
    } else {
      if (clickedPrice < lastPrice && !tpLevel) {
        setTpLevel(clickedPrice);
      } else if (clickedPrice > lastPrice && !slLevel) {
        setSlLevel(clickedPrice);
      }
    }
  };
  
  const handleValidate = () => {
    if (!userAnswer || !tpLevel || !slLevel) return;
    
    const isCorrect = userAnswer === exercise.correctAnswer;
    
    // Generate outcome candles
    const lastCandle = candles[candles.length - 1];
    const outcome = generateOutcomeCandles(lastCandle, 30, isCorrect, userAnswer);
    setRevealCandles(outcome);
    setStep('revealing');
    
    // Show result after reveal animation
    setTimeout(() => {
      setStep('result');
      setTimeout(() => {
        onAnswer(isCorrect);
      }, 2000);
    }, 3500);
  };
  
  const isCorrect = userAnswer === exercise.correctAnswer;
  const canValidate = tpLevel !== null && slLevel !== null;
  
  return (
    <div className="space-y-4">
      {/* Question */}
      <div className="text-center">
        <h3 className="text-lg font-bold text-foreground mb-1">{exercise.question}</h3>
        <p className="text-sm text-muted-foreground">Analyze the chart and take your position</p>
      </div>
      
      {/* Chart */}
      <div 
        ref={chartContainerRef}
        onClick={handleChartClick}
        className={cn(
          "relative",
          step === 'placement' && "cursor-crosshair"
        )}
      >
        <CandlestickChart 
          candles={candles} 
          revealCandles={revealCandles}
          isRevealing={step === 'revealing' || step === 'result'}
          showIndicators={step === 'result'}
          tpLevel={tpLevel}
          slLevel={slLevel}
          entryPrice={step !== 'choice' ? lastPrice : null}
        />
      </div>
      
      {/* Result overlay */}
      {step === 'result' && (
        <div className={cn(
          'glass-card p-4 flex items-center gap-3 animate-slide-up',
          isCorrect ? 'border-success/50' : 'border-destructive/50'
        )}>
          {isCorrect ? (
            <CheckCircle className="text-success flex-shrink-0" size={28} />
          ) : (
            <XCircle className="text-destructive flex-shrink-0" size={28} />
          )}
          <div>
            <p className={cn('font-bold', isCorrect ? 'text-success' : 'text-destructive')}>
              {isCorrect ? 'Excellent!' : 'Not quite...'}
            </p>
            <p className="text-sm text-muted-foreground">{exercise.explanation}</p>
          </div>
        </div>
      )}
      
      {/* Step 1: Buy/Sell Choice */}
      {step === 'choice' && (
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => handleDirectionChoice('buy')}
            className="trade-button trade-button-buy flex items-center gap-2 text-base py-3 px-6"
          >
            <TrendingUp size={20} />
            Buy
          </button>
          <button
            onClick={() => handleDirectionChoice('sell')}
            className="trade-button trade-button-sell flex items-center gap-2 text-base py-3 px-6"
          >
            <TrendingDown size={20} />
            Sell
          </button>
        </div>
      )}
      
      {/* Step 2: TP/SL Placement */}
      {step === 'placement' && (
        <div className="space-y-3">
          <div className="text-center text-sm text-muted-foreground">
            <p>Click {userAnswer === 'buy' ? 'above' : 'below'} to place your <span className="text-success font-semibold">TP</span></p>
            <p>Click {userAnswer === 'buy' ? 'below' : 'above'} to place your <span className="text-destructive font-semibold">SL</span></p>
          </div>
          
          <div className="flex justify-center gap-4 text-sm">
            <span className={cn(
              "px-3 py-1 rounded-full",
              tpLevel ? "bg-success/20 text-success" : "bg-muted text-muted-foreground"
            )}>
              TP: {tpLevel ? tpLevel.toFixed(1) : '—'}
            </span>
            <span className={cn(
              "px-3 py-1 rounded-full",
              slLevel ? "bg-destructive/20 text-destructive" : "bg-muted text-muted-foreground"
            )}>
              SL: {slLevel ? slLevel.toFixed(1) : '—'}
            </span>
          </div>
          
          <button
            onClick={handleValidate}
            disabled={!canValidate}
            className={cn(
              "w-full py-3 rounded-xl font-bold transition-all",
              canValidate 
                ? "bg-success text-white hover:opacity-90" 
                : "bg-muted text-muted-foreground cursor-not-allowed"
            )}
          >
            Validate
          </button>
        </div>
      )}
      
      {step === 'revealing' && (
        <div className="text-center text-muted-foreground animate-pulse">
          Revealing outcome...
        </div>
      )}
    </div>
  );
}
