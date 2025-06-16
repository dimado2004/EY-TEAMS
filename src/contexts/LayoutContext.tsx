import React, { createContext, useContext, useState, useCallback } from 'react';
import useBreakpoint, { BreakpointState } from '../hooks/useBreakpoint';

interface LayoutContextType extends BreakpointState {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (isOpen: boolean) => void;
  adaptToScreenSize: () => void;
}

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

export const LayoutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const breakpoint = useBreakpoint();

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev);
  }, []);

  const setSidebarOpen = useCallback((isOpen: boolean) => {
    setIsSidebarOpen(isOpen);
  }, []);

  const adaptToScreenSize = useCallback(() => {
    // Ferme automatiquement la sidebar sur les petits écrans
    if (breakpoint.isSmallScreen) {
      setIsSidebarOpen(false);
    } else {
      setIsSidebarOpen(true);
    }
  }, [breakpoint.isSmallScreen]);

  // Adapte automatiquement lors des changements de taille d'écran
  React.useEffect(() => {
    adaptToScreenSize();
  }, [breakpoint.isSmallScreen, adaptToScreenSize]);

  const value = {
    ...breakpoint,
    isSidebarOpen,
    toggleSidebar,
    setSidebarOpen,
    adaptToScreenSize,
  };

  return (
    <LayoutContext.Provider value={value}>
      {children}
    </LayoutContext.Provider>
  );
};

export const useLayout = (): LayoutContextType => {
  const context = useContext(LayoutContext);
  if (context === undefined) {
    throw new Error('useLayout must be used within a LayoutProvider');
  }
  return context;
};

// Composant HOC pour appliquer les styles responsives
export const withResponsive = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  styles: {
    mobile?: string;
    tablet?: string;
    desktop?: string;
    container?: string;
  }
) => {
  return function WithResponsiveComponent(props: P) {
    const { isMobile, isTablet, isDesktop } = useLayout();
    
    let responsiveClass = styles.container || '';
    
    if (isMobile && styles.mobile) {
      responsiveClass += ` ${styles.mobile}`;
    } else if (isTablet && styles.tablet) {
      responsiveClass += ` ${styles.tablet}`;
    } else if (isDesktop && styles.desktop) {
      responsiveClass += ` ${styles.desktop}`;
    }

    return (
      <div className={responsiveClass}>
        <WrappedComponent {...props} />
      </div>
    );
  };
};

// Composant utilitaire pour les conteneurs responsives
export const ResponsiveContainer: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  const { isMobile, isTablet } = useLayout();

  const baseStyles = 'transition-all duration-300';
  const responsiveStyles = isMobile
    ? 'p-2 space-y-2'
    : isTablet
    ? 'p-4 space-y-3'
    : 'p-6 space-y-4';

  return (
    <div className={`${baseStyles} ${responsiveStyles} ${className}`}>
      {children}
    </div>
  );
};

// Composant utilitaire pour les grilles responsives
export const ResponsiveGrid: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  const { isMobile, isTablet } = useLayout();

  const baseStyles = 'grid gap-4 transition-all duration-300';
  const responsiveStyles = isMobile
    ? 'grid-cols-1'
    : isTablet
    ? 'grid-cols-2'
    : 'grid-cols-3';

  return (
    <div className={`${baseStyles} ${responsiveStyles} ${className}`}>
      {children}
    </div>
  );
}; 