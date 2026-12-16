import { SectionTabs } from './components/SectionTabs.jsx';
import { WebMcpTools } from './components/WebMcpTools.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { AppProvider } from './context/AppProvider.jsx';
import { useEvidenceMcp } from './hooks/useEvidenceMcp.js';
import { useSupportMessageMcp } from './hooks/useSupportMessageMcp.js';

// App itself reads no state, so it never re-renders after the first mount.
export function App() {
  // Agent tools: read-only evidence search, and message posting behind a consent gate.
  useEvidenceMcp();
  useSupportMessageMcp();

  return (
    <AppProvider>
      <WebMcpTools />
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
