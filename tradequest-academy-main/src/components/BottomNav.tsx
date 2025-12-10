import { GraduationCap, Target, User } from 'lucide-react';
import { cn } from '@/lib/utils';

type Tab = 'academy' | 'quiz' | 'profile';

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs = [
    { id: 'academy' as Tab, icon: GraduationCap, label: 'Académie' },
    { id: 'quiz' as Tab, icon: Target, label: 'Quiz' },
    { id: 'profile' as Tab, icon: User, label: 'Profil' },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-xl border-t border-border safe-area-pb">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={cn(
              'flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all',
              activeTab === id
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon 
              size={24} 
              className={cn(
                'transition-transform',
                activeTab === id && 'scale-110'
              )}
            />
            <span className="text-xs font-semibold">{label}</span>
            {activeTab === id && (
              <div className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-primary" />
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
