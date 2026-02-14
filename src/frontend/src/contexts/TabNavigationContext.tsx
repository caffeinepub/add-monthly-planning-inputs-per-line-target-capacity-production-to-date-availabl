import { createContext, useContext, ReactNode } from 'react';

interface TabNavigationContextValue {
  currentTab: string;
  navigateToTab: (tabId: string) => void;
}

const TabNavigationContext = createContext<TabNavigationContextValue | undefined>(undefined);

export function useTabNavigation() {
  const context = useContext(TabNavigationContext);
  if (!context) {
    throw new Error('useTabNavigation must be used within TabNavigationProvider');
  }
  return context;
}

interface TabNavigationProviderProps {
  children: ReactNode;
  currentTab: string;
  onTabChange: (tabId: string) => void;
}

export function TabNavigationProvider({ children, currentTab, onTabChange }: TabNavigationProviderProps) {
  return (
    <TabNavigationContext.Provider
      value={{
        currentTab,
        navigateToTab: onTabChange,
      }}
    >
      {children}
    </TabNavigationContext.Provider>
  );
}
