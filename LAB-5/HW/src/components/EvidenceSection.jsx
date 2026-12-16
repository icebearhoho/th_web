import { useAppDispatch, useAppState } from '../context/AppContext.js';
import { clips as allClips, players, stages } from '../data/evidence.js';
import { filterClips } from '../lib/filterClips.js';
import { EvidenceGrid } from './EvidenceGrid.jsx';
import styles from './EvidenceSection.module.css';

export function EvidenceSection({ clips = allClips }) {
  const { currentPage, filters } = useAppState();
  const dispatch = useAppDispatch();

  // Derived while rendering: the filtered list is never stored or synced.
  const visibleClips = filterClips(clips, filters);
  const setFilter = (key) => (event) =>
    dispatch({ type: 'SET_FILTER', payload: { key, value: event.target.value } });

  return (
    <div className={styles.section}>
      <div className={styles.filters}>
        <label htmlFor="filter-player">Player</label>
        <select id="filter-player" value={filters.player} onChange={setFilter('player')}>
          <option value="all">All players</option>
          {players.map((player) => (
            <option key={player} value={player}>
              {player}
            </option>
          ))}
        </select>
        <label htmlFor="filter-stage">Stage</label>
        <select id="filter-stage" value={filters.stage} onChange={setFilter('stage')}>
          <option value="all">All stages</option>
          {stages.map((stage) => (
            <option key={stage} value={stage}>
              {stage}
            </option>
          ))}
        </select>
      </div>
      {visibleClips.length === 0 ? (
        <p>No clips match these filters.</p>
      ) : (
        <EvidenceGrid
          clips={visibleClips}
          page={currentPage}
          onPageChange={(page) => dispatch({ type: 'SET_PAGE', payload: page })}
        />
      )}
    </div>
  );
}
