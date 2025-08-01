
import React from 'react';

interface ViewToggleProps {
  viewMode: 'current' | 'original';
  setViewMode: (mode: 'current' | 'original') => void;
}

export const ViewToggle: React.FC<ViewToggleProps> = ({ viewMode, setViewMode }) => {
  const baseClasses = "px-3 py-1.5 text-sm font-semibold rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-electric-blue focus:ring-offset-2 dark:focus:ring-offset-dark-gray";
  const activeClasses = "bg-electric-blue text-black";
  const inactiveClasses = "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600";

  return (
    <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
      <button
        onClick={() => setViewMode('current')}
        className={`${baseClasses} ${viewMode === 'current' ? activeClasses : inactiveClasses}`}
        aria-pressed={viewMode === 'current'}
      >
        My Edits
      </button>
      <button
        onClick={() => setViewMode('original')}
        className={`${baseClasses} ${viewMode === 'original' ? activeClasses : inactiveClasses}`}
        aria-pressed={viewMode === 'original'}
      >
        Original
      </button>
    </div>
  );
};
