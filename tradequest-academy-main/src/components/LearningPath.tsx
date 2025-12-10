import { useState } from 'react';
import { Lesson } from '@/types/trading';
import { Lock, Check, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LearningPathProps {
  lessons: Lesson[];
  currentLesson: number;
  onStartLesson: (lessonId: number) => void;
}

export function LearningPath({ lessons, currentLesson, onStartLesson }: LearningPathProps) {
  const [selectedLesson, setSelectedLesson] = useState<number | null>(null);
  
  const getNodeStatus = (lesson: Lesson, index: number) => {
    if (lesson.completed) return 'completed';
    if (index === currentLesson) return 'current';
    return 'locked';
  };
  
  // Group lessons into rows of 4 for better layout
  const rows: Lesson[][] = [];
  for (let i = 0; i < lessons.length; i += 4) {
    rows.push(lessons.slice(i, i + 4));
  }
  
  return (
    <div className="relative py-4 px-2">
      <div className="space-y-8">
        {rows.map((row, rowIndex) => (
          <div 
            key={rowIndex} 
            className={cn(
              "flex justify-center gap-4 md:gap-6",
              rowIndex % 2 === 1 && "flex-row-reverse" // Alternate direction for snake pattern
            )}
          >
            {row.map((lesson, colIndex) => {
              const globalIndex = rowIndex * 4 + colIndex;
              const status = getNodeStatus(lesson, globalIndex);
              const isSelected = selectedLesson === lesson.id;
              
              return (
                <div
                  key={lesson.id}
                  className="relative flex flex-col items-center"
                >
                  {/* Popup */}
                  {isSelected && status !== 'locked' && (
                    <div className="absolute bottom-full mb-3 animate-slide-up z-20">
                      <div className="glass-card p-3 min-w-[160px] md:min-w-[180px] text-center shadow-xl">
                        <h3 className="font-bold text-foreground text-sm mb-1">{lesson.title}</h3>
                        <p className="text-xs text-muted-foreground mb-2">{lesson.description}</p>
                        <button
                          onClick={() => onStartLesson(lesson.id)}
                          className="w-full py-2 px-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm
                                   hover:opacity-90 transition-opacity flex items-center justify-center gap-1"
                        >
                          <Play size={14} fill="currentColor" />
                          Start
                        </button>
                        {/* Arrow */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 
                                      border-l-6 border-r-6 border-t-6 
                                      border-l-transparent border-r-transparent border-t-card/80" />
                      </div>
                    </div>
                  )}
                  
                  {/* Node */}
                  <button
                    onClick={() => setSelectedLesson(isSelected ? null : lesson.id)}
                    disabled={status === 'locked'}
                    className={cn(
                      'w-12 h-12 md:w-14 md:h-14 rounded-full border-3 font-bold text-lg transition-all duration-300 cursor-pointer flex items-center justify-center',
                      status === 'locked' && 'bg-muted border-muted-foreground/30 text-muted-foreground cursor-not-allowed',
                      status === 'current' && 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/40 hover:scale-110 animate-pulse-glow',
                      status === 'completed' && 'bg-success border-success text-success-foreground hover:scale-105'
                    )}
                  >
                    {status === 'locked' && <Lock size={18} />}
                    {status === 'current' && lesson.id}
                    {status === 'completed' && <Check size={18} strokeWidth={3} />}
                  </button>
                  
                  {/* Label */}
                  <span className={cn(
                    'mt-1 text-[10px] md:text-xs font-semibold text-center max-w-[60px] md:max-w-[70px] truncate',
                    status === 'locked' ? 'text-muted-foreground/50' : 'text-muted-foreground'
                  )}>
                    {lesson.concept}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
