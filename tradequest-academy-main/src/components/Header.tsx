import { Coins, Zap } from 'lucide-react';
import { UserProgress } from '@/types/trading';

interface HeaderProps {
  progress: UserProgress;
}

export function Header({ progress }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="flex items-center justify-between px-4 py-3 max-w-lg mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 
                        flex items-center justify-center shadow-lg shadow-primary/30">
            <span className="text-xl font-black text-white">TQ</span>
          </div>
          <span className="font-black text-lg text-foreground hidden sm:block">TradeQuest</span>
        </div>
        
        {/* Stats */}
        <div className="flex items-center gap-3">
          {/* XP */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary">
            <Zap size={16} className="text-primary" fill="currentColor" />
            <span className="font-bold text-sm text-foreground">{progress.xp}</span>
          </div>
          
          {/* Schmekels */}
          <div className="schmekels-badge">
            <Coins size={16} className="animate-coin-spin" style={{ animationIterationCount: 1 }} />
            <span>{progress.schmekels.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
