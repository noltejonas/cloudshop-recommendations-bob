/**
 * ViewToggle Component
 * 
 * Toggle between grid and list view with localStorage persistence
 */

import React, { useState } from 'react';
import { ContentSwitcher, Switch } from '@carbon/react';

export type ViewMode = 'grid' | 'list';

export interface ViewToggleProps {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
  className?: string;
}

const VIEW_MODE_STORAGE_KEY = 'cloudshop-view-mode';

export const ViewToggle: React.FC<ViewToggleProps> = ({
  value,
  onChange,
  className = '',
}) => {
  const selectedIndex = value === 'grid' ? 0 : 1;

  const handleChange = (data: any) => {
    const newMode: ViewMode = data.index === 0 ? 'grid' : 'list';
    onChange(newMode);
    
    // Persist to localStorage
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, newMode);
    } catch (error) {
      console.warn('Failed to save view mode to localStorage:', error);
    }
  };

  return (
    <div className={`view-toggle ${className}`}>
      <ContentSwitcher
        selectedIndex={selectedIndex}
        onChange={handleChange}
        size="sm"
      >
        <Switch name="grid" text="Raster" />
        <Switch name="list" text="Liste" />
      </ContentSwitcher>
    </div>
  );
};

/**
 * Hook to manage view mode with localStorage persistence
 */
export const useViewMode = (): [ViewMode, (mode: ViewMode) => void] => {
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      const stored = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      return (stored === 'list' ? 'list' : 'grid') as ViewMode;
    } catch {
      return 'grid';
    }
  });

  return [viewMode, setViewMode];
};

// Made with Bob