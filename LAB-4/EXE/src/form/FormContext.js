import { createContext, useContext } from 'react';

// Plain JS on purpose: the provider JSX lives in SimpleForm.jsx.
export const FormContext = createContext(null);

export const useFormContext = () => {
  const context = useContext(FormContext);
  if (context === null) {
    throw new Error('useFormContext must be used inside <SimpleForm>');
  }
  return context;
};