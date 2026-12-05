import { createContext, useContext, useState } from 'react';

const AppealFormContext = createContext(null);

function validateAppeal(values) {
  const errors = {};
  if (!values.evidenceUrl.trim().startsWith('https://')) {
    errors.evidenceUrl = 'Evidence URL must start with https://';
  }
  if (values.statement.trim().length < 20) {
    errors.statement = 'Appeal statement must be at least 20 characters.';
  }
  return errors;
}

export function AppealFormProvider({ children }) {
  const [values, setValues] = useState({ evidenceUrl: '', statement: '' });
  const [submittedData, setSubmittedData] = useState(null);

  // Synchronous derived validation during render (zero useEffect)
  const errors = validateAppeal(values);
  const isValid = Object.keys(errors).length === 0;

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (playerID) => {
    if (!isValid) return;
    setSubmittedData({
      playerID,
      ...values,
      submittedAt: new Date().toISOString(),
    });
  };

  return (
    <AppealFormContext.Provider
      value={{ values, errors, isValid, submittedData, handleChange, handleSubmit }}
    >
      {children}
    </AppealFormContext.Provider>
  );
}

export function useAppealForm() {
  const ctx = useContext(AppealFormContext);
  if (!ctx) throw new Error('useAppealForm must be used within AppealFormProvider');
  return ctx;
}
