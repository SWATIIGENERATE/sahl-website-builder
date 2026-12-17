import React, { createContext, useContext, useState, ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType>({ theme: 'system', setTheme: () => {} });

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children, defaultTheme = 'system' }: { children: ReactNode, defaultTheme?: Theme }) => {
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  
  // Minimal theme integration logic placeholder
  // In a real implementation, this would sync with HTML dataset or theme package tokens

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <div data-bs-theme={theme === 'system' ? 'light' : theme} className={`theme-${theme}`}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
