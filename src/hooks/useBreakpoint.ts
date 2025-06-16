import { useState, useEffect } from 'react';

// Définition des breakpoints (en pixels)
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof breakpoints;

export interface BreakpointState {
  isMobile: boolean;      // < 640px
  isTablet: boolean;      // 640px - 1024px
  isDesktop: boolean;     // > 1024px
  isSmallScreen: boolean; // < 768px
  currentBreakpoint: Breakpoint;
}

const useBreakpoint = (): BreakpointState => {
  const [state, setState] = useState<BreakpointState>({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    isSmallScreen: false,
    currentBreakpoint: '2xl',
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      
      setState({
        isMobile: width < breakpoints.sm,
        isTablet: width >= breakpoints.sm && width < breakpoints.lg,
        isDesktop: width >= breakpoints.lg,
        isSmallScreen: width < breakpoints.md,
        currentBreakpoint: 
          width < breakpoints.sm ? 'sm' :
          width < breakpoints.md ? 'md' :
          width < breakpoints.lg ? 'lg' :
          width < breakpoints.xl ? 'xl' : '2xl',
      });
    };

    // Initial check
    handleResize();

    // Add event listener
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return state;
};

export default useBreakpoint; 