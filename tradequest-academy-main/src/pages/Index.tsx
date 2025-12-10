import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { LearningPath } from '@/components/LearningPath';
import { QuizInterface } from '@/components/QuizInterface';
import { ProfileView } from '@/components/ProfileView';
import { lessons as initialLessons } from '@/data/lessons';
import { UserProgress, Lesson, StreakData } from '@/types/trading';
import { ArrowLeft, Coins, Zap, Flame } from 'lucide-react';
import { toast } from 'sonner';
import { 
  updateStreak, 
  getStreakData, 
  saveProgress, 
  loadProgress, 
  saveLessons, 
  loadLessons 
} from '@/utils/streakManager';

type Tab = 'academy' | 'quiz' | 'profile';

const Index = () => {
  const [activeTab, setActiveTab] = useState<Tab>('academy');
  const [lessons, setLessons] = useState<Lesson[]>(() => loadLessons() || initialLessons);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [currentExercise, setCurrentExercise] = useState(0);
  const [streakData, setStreakData] = useState<StreakData>(() => getStreakData());
  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = loadProgress();
    return saved || {
      schmekels: 1000,
      xp: 0,
      level: 1,
      currentLesson: 0,
      completedLessons: [],
      winRate: 0,
      totalTrades: 0,
    };
  });
  
  // Check streak on mount
  useEffect(() => {
    const { streakData: newStreakData, isNewDay, streakBroken } = updateStreak();
    setStreakData(newStreakData);
    
    if (isNewDay && newStreakData.currentStreak > 1) {
      toast.success(`${newStreakData.currentStreak} Day Streak! 🔥`, {
        description: 'Keep it up!',
        icon: <Flame className="text-orange-500" />,
      });
    } else if (streakBroken) {
      toast.error('Streak lost!', {
        description: 'Start a new streak today!',
      });
    }
  }, []);
  
  // Save progress when it changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);
  
  // Save lessons when they change
  useEffect(() => {
    saveLessons(lessons);
  }, [lessons]);
  
  const handleStartLesson = (lessonId: number) => {
    const lesson = lessons.find(l => l.id === lessonId);
    if (lesson) {
      setActiveLesson(lesson);
      setCurrentExercise(0);
    }
  };
  
  const handleAnswer = (isCorrect: boolean) => {
    const schmekelReward = isCorrect ? 50 : -20;
    const xpReward = isCorrect ? 25 : 5;
    
    setProgress(prev => {
      const newTotalTrades = prev.totalTrades + 1;
      const wins = Math.round((prev.winRate / 100) * prev.totalTrades) + (isCorrect ? 1 : 0);
      const newWinRate = Math.round((wins / newTotalTrades) * 100);
      const newXp = prev.xp + xpReward;
      const newLevel = Math.floor(newXp / 100) + 1;
      
      return {
        ...prev,
        schmekels: Math.max(0, prev.schmekels + schmekelReward),
        xp: newXp,
        level: newLevel,
        totalTrades: newTotalTrades,
        winRate: newWinRate,
      };
    });
    
    // Show reward toast
    if (isCorrect) {
      toast.success(`+50 Schmekels! +25 XP`, {
        icon: <Coins className="text-gold" />,
      });
    } else {
      toast.error(`-20 Schmekels... +5 XP`, {
        icon: <Zap className="text-primary" />,
      });
    }
    
    // Move to next exercise or complete lesson
    if (activeLesson && currentExercise < activeLesson.exercises.length - 1) {
      setCurrentExercise(prev => prev + 1);
    } else if (activeLesson) {
      // Complete lesson
      setLessons(prev => prev.map(l => 
        l.id === activeLesson.id ? { ...l, completed: true } : l
      ));
      setProgress(prev => ({
        ...prev,
        completedLessons: [...prev.completedLessons, activeLesson.id],
        currentLesson: Math.min(prev.currentLesson + 1, lessons.length - 1),
      }));
      
      toast.success('Lesson completed! 🎉', {
        description: `You finished "${activeLesson.title}"`,
      });
      
      setActiveLesson(null);
    }
  };
  
  const handleBackToPath = () => {
    setActiveLesson(null);
    setCurrentExercise(0);
  };
  
  return (
    <div className="min-h-screen bg-background">
      <Header progress={progress} streakData={streakData} />
      
      <main className="max-w-lg mx-auto px-4 pt-8 pb-24">
        {activeTab === 'academy' && (
          <>
            {activeLesson ? (
              <div className="space-y-4">
                <button
                  onClick={handleBackToPath}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft size={20} />
                  <span className="font-semibold">Back to path</span>
                </button>
                
                <div className="glass-card p-4 mb-4">
                  <h2 className="text-lg font-black text-foreground">{activeLesson.title}</h2>
                  <p className="text-sm text-muted-foreground">{activeLesson.description}</p>
                </div>
                
                <QuizInterface
                  exercise={activeLesson.exercises[currentExercise]}
                  onAnswer={handleAnswer}
                  exerciseIndex={currentExercise}
                  totalExercises={activeLesson.exercises.length}
                />
              </div>
            ) : (
              <div className="space-y-8">
                <div className="text-center pt-2">
                  <h1 className="text-xl font-black text-foreground mb-1">Your Path</h1>
                  <p className="text-sm text-muted-foreground">Master trading step by step</p>
                </div>
                
                <LearningPath
                  lessons={lessons}
                  currentLesson={progress.currentLesson}
                  onStartLesson={handleStartLesson}
                />
              </div>
            )}
          </>
        )}
        
        {activeTab === 'quiz' && (
          <div className="space-y-4">
            <div className="text-center">
              <h1 className="text-xl font-black text-foreground mb-1">Infinite Practice</h1>
              <p className="text-sm text-muted-foreground">Train without limits</p>
            </div>
            
            <QuizInterface
              exercise={{
                id: Date.now(),
                question: 'Analyze this chart and take your position',
                correctAnswer: Math.random() > 0.5 ? 'buy' : 'sell',
                explanation: 'Keep practicing to improve your instincts!',
              }}
              onAnswer={handleAnswer}
              exerciseIndex={0}
              totalExercises={1}
            />
          </div>
        )}
        
        {activeTab === 'profile' && (
          <ProfileView progress={progress} streakData={streakData} />
        )}
      </main>
      
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

export default Index;
