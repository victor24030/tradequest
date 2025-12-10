import { UserProgress, StreakData } from '@/types/trading';
import { Trophy, Target, TrendingUp, Award, Coins, Zap, Flame, BookOpen } from 'lucide-react';

interface ProfileViewProps {
  progress: UserProgress;
  streakData: StreakData;
}

export function ProfileView({ progress, streakData }: ProfileViewProps) {
  const ranks = ['Bronze', 'Silver', 'Gold', 'Diamond'];
  const currentRank = Math.min(Math.floor(progress.level / 5), 3);
  const rankColors = [
    'from-amber-700 to-amber-500',
    'from-slate-400 to-slate-300',
    'from-yellow-500 to-amber-400',
    'from-cyan-400 to-blue-500',
  ];
  
  return (
    <div className="space-y-4 pb-24">
      {/* Profile Card */}
      <div className="glass-card p-5 text-center">
        <div className={`w-20 h-20 mx-auto rounded-full bg-gradient-to-br ${rankColors[currentRank]} 
                       flex items-center justify-center mb-3 shadow-xl`}>
          <Trophy size={36} className="text-white" />
        </div>
        <h2 className="text-xl font-black text-foreground mb-1">Trader Level {progress.level}</h2>
        <p className="text-muted-foreground font-semibold text-sm">Rank: {ranks[currentRank]}</p>
        
        {/* Level progress */}
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Level {progress.level}</span>
            <span className="text-muted-foreground">Level {progress.level + 1}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-purple-500 rounded-full transition-all duration-500"
              style={{ width: `${(progress.xp % 100)}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">{100 - (progress.xp % 100)} XP to next level</p>
        </div>
      </div>
      
      {/* Daily Streak */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 
                          flex items-center justify-center">
              <Flame size={24} className="text-white" />
            </div>
            <div>
              <p className="text-2xl font-black text-foreground">{streakData.currentStreak}</p>
              <p className="text-xs text-muted-foreground">Day Streak</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-foreground">{streakData.longestStreak}</p>
            <p className="text-xs text-muted-foreground">Best Streak</p>
          </div>
        </div>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={Coins}
          label="Schmekels"
          value={progress.schmekels.toLocaleString()}
          gradient="from-amber-500 to-yellow-400"
        />
        <StatCard
          icon={Zap}
          label="Total XP"
          value={progress.xp.toString()}
          gradient="from-primary to-purple-500"
        />
        <StatCard
          icon={Target}
          label="Win Rate"
          value={`${progress.winRate}%`}
          gradient="from-emerald-500 to-green-400"
        />
        <StatCard
          icon={TrendingUp}
          label="Trades"
          value={progress.totalTrades.toString()}
          gradient="from-blue-500 to-cyan-400"
        />
        <StatCard
          icon={BookOpen}
          label="Lessons"
          value={progress.completedLessons.length.toString()}
          gradient="from-purple-500 to-pink-400"
        />
        <StatCard
          icon={Flame}
          label="Days Played"
          value={streakData.totalDaysPlayed.toString()}
          gradient="from-orange-500 to-red-400"
        />
      </div>
      
      {/* Achievements */}
      <div className="glass-card p-4">
        <h3 className="font-bold text-foreground mb-3 flex items-center gap-2 text-sm">
          <Award className="text-gold" size={18} />
          Achievements
        </h3>
        <div className="space-y-2">
          <Achievement 
            title="First Trade"
            description="Complete your first trade"
            completed={progress.totalTrades > 0}
          />
          <Achievement 
            title="Scholar"
            description="Complete 5 lessons"
            completed={progress.completedLessons.length >= 5}
          />
          <Achievement 
            title="Consistent"
            description="Reach a 7-day streak"
            completed={streakData.longestStreak >= 7}
          />
          <Achievement 
            title="Lucky Trader"
            description="Reach 60% win rate"
            completed={progress.winRate >= 60}
          />
          <Achievement 
            title="Rich"
            description="Earn 5000 Schmekels"
            completed={progress.schmekels >= 5000}
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, gradient }: { 
  icon: typeof Coins; 
  label: string; 
  value: string;
  gradient: string;
}) {
  return (
    <div className="glass-card p-3">
      <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradient} 
                     flex items-center justify-center mb-2`}>
        <Icon size={18} className="text-white" />
      </div>
      <p className="text-xl font-black text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function Achievement({ title, description, completed }: {
  title: string;
  description: string;
  completed: boolean;
}) {
  return (
    <div className={`flex items-center gap-3 p-2 rounded-xl transition-all
                   ${completed ? 'bg-success/10 border border-success/30' : 'bg-muted/50'}`}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm
                     ${completed ? 'bg-success text-white' : 'bg-muted text-muted-foreground'}`}>
        {completed ? '✓' : '○'}
      </div>
      <div>
        <p className={`font-semibold text-sm ${completed ? 'text-foreground' : 'text-muted-foreground'}`}>
          {title}
        </p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
