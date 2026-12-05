import { Navigate, Route, Routes } from 'react-router';
import { AppealFormProvider } from './context/AppealFormContext';
import FairPlayAppealPortal from './components/FairPlayAppealPortal';

const DEFAULT_SLA_DEADLINE = Date.now() + 15 * 60 * 1000;

export default function App({ slaDeadline = DEFAULT_SLA_DEADLINE }) {
  return (
    <AppealFormProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/dossier/himass" replace />} />
        <Route
          path="/dossier/:playerID"
          element={<FairPlayAppealPortal slaDeadline={slaDeadline} />}
        />
      </Routes>
    </AppealFormProvider>
  );
}
