import { SectionTabs } from './components/SectionTabs.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { AppProvider } from './context/AppProvider.jsx';
import { useEvidenceMcp } from './hooks/useEvidenceMcp.js';

// App itself reads no state, so it never re-renders after the first mount.
export function App() {
  // Exposes the read-only searchEvidenceClips tool to browser AI agents.
  useEvidenceMcp();

  return (
    <AppProvider>
      <header className="site-header">
        <h1 className="site-title">#JusticeForHimassTanVuu Evidence Archive</h1>
        <ThemeToggle />
      </header>
      <main>
        <SectionTabs />
      </main>
    </AppProvider>
  );
}
