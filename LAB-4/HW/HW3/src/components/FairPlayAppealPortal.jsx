import { useId, useMemo } from 'react';
import { NavLink, useParams } from 'react-router';
import { useAppealForm } from '../context/AppealFormContext';
import { useAppealSlaTimer } from '../hooks/useAppealSlaTimer';

const DOSSIERS = {
  himass: {
    playerID: 'himass',
    displayName: 'Himass',
    team: 'CES',
    infraction: 'Unsportsmanlike Conduct (Match 4)',
    penaltyMatches: 4,
    baselineMatches: 2,
  },
  tanvuu: {
    playerID: 'tanvuu',
    displayName: 'TanVuu',
    team: 'TE',
    infraction: 'Comms Protocol Violation',
    penaltyMatches: 2,
    baselineMatches: 2,
  },
};

function computeMatrix(dossier) {
  const ratio = (dossier.penaltyMatches / dossier.baselineMatches).toFixed(2);
  const status = Number(ratio) > 1.0 ? 'DISPROPORTIONATE' : 'STANDARD';
  return { ratio, status };
}

export default function FairPlayAppealPortal({ slaDeadline }) {
  const { playerID = 'himass' } = useParams();
  const dossier = DOSSIERS[playerID.toLowerCase()];

  const { formatted } = useAppealSlaTimer(slaDeadline);
  const { values, errors, isValid, submittedData, handleChange, handleSubmit } = useAppealForm();

  const urlId = useId();
  const stmtId = useId();

  const matrix = useMemo(() => (dossier ? computeMatrix(dossier) : null), [dossier]);

  if (!dossier) {
    return (
      <div className="panel" role="alert">
        <h2>404: Player Dossier Not Found</h2>
        <p>Select Himass or TanVuu above.</p>
      </div>
    );
  }

  return (
    <div className="portal-shell">
      <header className="portal-header">
        <h1>Esports Fair-Play Appeal Tribunal</h1>
        <nav className="dossier-nav" aria-label="Player Dossiers">
          <NavLink
            to="/dossier/himass"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Himass Dossier
          </NavLink>
          <NavLink
            to="/dossier/tanvuu"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            TanVuu Dossier
          </NavLink>
        </nav>
      </header>

      <div className="sla-banner" role="timer" aria-live="polite">
        <span>Appeal Submission SLA Window (Zero-Drift Clock)</span>
        <strong data-testid="sla-timer">{formatted}</strong>
      </div>

      <div className="dossier-grid">
        <section className="panel" aria-labelledby="dossier-heading">
          <h2 id="dossier-heading">Dossier: {dossier.displayName}</h2>
          <dl className="meta-list">
            <dt>Team</dt>
            <dd>{dossier.team}</dd>
            <dt>Infraction</dt>
            <dd>{dossier.infraction}</dd>
            <dt>Penalty</dt>
            <dd>{dossier.penaltyMatches} matches</dd>
            <dt>Disproportionality Ratio</dt>
            <dd data-testid="matrix-status">
              {matrix.ratio}x ({matrix.status})
            </dd>
          </dl>
        </section>

        <section className="panel" aria-labelledby="appeal-heading">
          <h2 id="appeal-heading">Submit Appeal</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit(dossier.playerID);
            }}
            noValidate
          >
            <div className="field-group">
              <label htmlFor={urlId}>VOD / Evidence URL</label>
              <input
                id={urlId}
                type="url"
                value={values.evidenceUrl}
                onChange={(e) => handleChange('evidenceUrl', e.target.value)}
                aria-invalid={!!errors.evidenceUrl}
                aria-describedby={errors.evidenceUrl ? `${urlId}-err` : undefined}
                placeholder="https://..."
              />
              {errors.evidenceUrl && (
                <span id={`${urlId}-err`} className="error-text" role="alert">
                  {errors.evidenceUrl}
                </span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor={stmtId}>Appeal Statement</label>
              <textarea
                id={stmtId}
                rows={3}
                value={values.statement}
                onChange={(e) => handleChange('statement', e.target.value)}
                aria-invalid={!!errors.statement}
                aria-describedby={errors.statement ? `${stmtId}-err` : undefined}
                placeholder="Explain the disproportionality..."
              />
              {errors.statement && (
                <span id={`${stmtId}-err`} className="error-text" role="alert">
                  {errors.statement}
                </span>
              )}
            </div>

            <button type="submit" className="submit-btn" disabled={!isValid}>
              Submit Official Appeal
            </button>
          </form>

          {submittedData && (
            <dl className="meta-list" style={{ marginTop: '1rem' }} data-testid="submitted-appeal">
              <dt>Submitted For</dt>
              <dd>{submittedData.playerID}</dd>
              <dt>Evidence</dt>
              <dd>{submittedData.evidenceUrl}</dd>
            </dl>
          )}
        </section>
      </div>
    </div>
  );
}
