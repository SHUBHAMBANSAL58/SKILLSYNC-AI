import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Zap,
  X,
  Upload,
  FolderPlus,
  Video,
  ShieldCheck,
  Target,
  ChevronRight,
} from 'lucide-react';

export type QuickActionId =
  | 'upload-resume'
  | 'create-project'
  | 'start-interview'
  | 'verify-skill'
  | 'add-daily-goal';

interface QuickActionsMenuProps {
  onAction: (action: QuickActionId) => void;
}

interface QuickActionItem {
  id: QuickActionId;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'upload-resume',
    label: 'Upload Resume',
    description: 'Scan PDF/TXT in ATS Intelligence Lab',
    icon: Upload,
    accentClass: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
  },
  {
    id: 'create-project',
    label: 'Create Project',
    description: 'Add & score a verified portfolio build',
    icon: FolderPlus,
    accentClass: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
  },
  {
    id: 'start-interview',
    label: 'Start Interview',
    description: 'Launch live AI mock interview drill',
    icon: Video,
    accentClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  },
  {
    id: 'verify-skill',
    label: 'Verify Skill',
    description: 'Run sandboxed coding & quiz challenge',
    icon: ShieldCheck,
    accentClass: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  },
  {
    id: 'add-daily-goal',
    label: 'Add Daily Goal',
    description: 'Schedule hourly micro-learning block',
    icon: Target,
    accentClass: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  },
];

export const QuickActionsMenu: React.FC<QuickActionsMenuProps> = ({ onAction }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (id: QuickActionId) => {
    setIsOpen(false);
    onAction(id);
  };

  const menuContent = (
    <div
      ref={containerRef}
      data-testid="quick-actions-floating"
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-2.5"
    >
      {isOpen && (
        <div
          id="quick-actions-popover"
          role="menu"
          aria-label="Dashboard Quick Actions"
          className="w-72 sm:w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#0c1224]/95 border border-indigo-500/30 shadow-2xl backdrop-blur-xl p-2.5 space-y-1 animate-fadeIn"
        >
          <div className="px-2.5 py-1.5 flex items-center justify-between border-b border-slate-800/80 mb-1">
            <span className="text-[11px] font-bold text-slate-300 tracking-wide">
              Quick Actions
            </span>
            <span className="text-[10px] font-mono text-slate-500">ESC to close</span>
          </div>

          {QUICK_ACTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => handleSelect(item.id)}
                className="w-full p-2.5 rounded-xl hover:bg-slate-800/75 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${item.accentClass}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {item.description}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-300 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            );
          })}
        </div>
      )}

      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="quick-actions-popover"
        aria-label={isOpen ? 'Close Quick Actions menu' : 'Quick Actions'}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`h-11 px-4 rounded-full font-semibold text-xs flex items-center gap-2 shadow-xl transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
          isOpen
            ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
            : 'bg-indigo-600 hover:bg-indigo-500 border-indigo-400/40 text-white shadow-indigo-600/30'
        }`}
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4" />
            <span>Close</span>
          </>
        ) : (
          <>
            <Zap className="w-4 h-4 text-cyan-300" />
            <span>Quick Actions</span>
          </>
        )}
      </button>
    </div>
  );

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(menuContent, document.body);
};
