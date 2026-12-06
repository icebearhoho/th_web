import { EvidenceSection } from './components/EvidenceSection.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { AppProvider } from './context/AppProvider.jsx';

// App itself reads no state, so it never re-renders after the first mount.
export function App() {
  return (
    <AppProvider>
      <header className="site-header">
        <h1 className="site-title">#JusticeForHimassTanVuu Evidence Archive</h1>
        <ThemeToggle />
      </header>
      <main>
        <EvidenceSection />
      </main>
    </AppProvider>
  );
}
