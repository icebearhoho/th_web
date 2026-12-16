import { useAppDispatch, useAppState } from '../context/AppContext.js';
import { ChatWorkspace } from './ChatWorkspace.jsx';
import { EvidenceSection } from './EvidenceSection.jsx';
import { ReelsSection } from './ReelsSection.jsx';

const panels = {
  reels: ReelsSection,
  evidence: EvidenceSection,
  chat: ChatWorkspace,
};

const tabs = [
  { id: 'reels', label: 'Reels' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'chat', label: 'Chat' },
];

// activeTab lives in the reducer state, so the evidence page survives a tab switch.
export function SectionTabs() {
  const { activeTab } = useAppState();
  const dispatch = useAppDispatch();
  const Panel = panels[activeTab];

  return (
    <>
      <div role="tablist" aria-label="Sections" className="tab-list">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={activeTab === id}
            aria-controls="tab-panel"
            onClick={() => dispatch({ type: 'SET_TAB', payload: id })}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="tab-panel" className="tab-panel" aria-labelledby={`tab-${activeTab}`}>
        <Panel />
      </div>
    </>
  );
}
