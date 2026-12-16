import { useAppDispatch, useAppState } from '../context/AppContext.js';
import { clips } from '../data/evidence.js';
import { EvidenceGrid } from './EvidenceGrid.jsx';

export function EvidenceSection() {
  const { currentPage } = useAppState();
  const dispatch = useAppDispatch();

  return (
    <EvidenceGrid
      clips={clips}
      page={currentPage}
      onPageChange={(page) => dispatch({ type: 'SET_PAGE', payload: page })}
    />
  );
}
