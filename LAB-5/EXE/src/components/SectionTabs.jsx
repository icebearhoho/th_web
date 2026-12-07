import { useAppDispatch, useAppState } from '../context/AppContext.js';
import { EvidenceSection } from './EvidenceSection.jsx';
import { ReelsSection } from './ReelsSection.jsx';

const tabs = [
  { id: 'reels', label: 'Reels' },
  { id: 'evidence', label: 'Evidence' },
];

// activeTab lives in the reducer state, so the evidence page survives a tab switch.
export function SectionTabs() {
  const { activeTab } = useAppState();
  const dispatch = useAppDispatch();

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
        {activeTab === 'reels' ? <ReelsSection /> : <EvidenceSection />}
      </div>
    </>
  );
}
