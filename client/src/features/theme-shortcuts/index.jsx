import ThemeProvider, { useTheme } from './ThemeProvider.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import ShortcutsHelp from './ShortcutsHelp.jsx';

export default function FeatureRoot({ children }) {
  return (
    <ThemeProvider>
      {children}
    </ThemeProvider>
  );
}

export { ThemeProvider, useTheme, ThemeToggle, ShortcutsHelp };