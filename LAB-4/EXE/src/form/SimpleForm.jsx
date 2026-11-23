import { useState } from 'react';
import { FormContext } from './FormContext.js';
import { InputField } from './InputField.jsx';
import { ShowData } from './ShowData.jsx';
import { validateForm } from './validateForm.js';

const initialValues = { name: '', email: '', subject: '' };

export const SimpleForm = () => {
  const [values, setValues] = useState(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  // Derived during render: no useEffect, no extra render pass.
  const errors = validateForm(values);
  const isValid = Object.keys(errors).length === 0;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    if (isValid) {
      setResult(values);
    }
  };

  // Errors are shown only after the first submit attempt.
  const contextValue = { values, errors: submitted ? errors : {}, handleChange };

  return (
    <FormContext.Provider value={contextValue}>
      <section aria-labelledby="form-title">
        <h1 id="form-title">Contact form</h1>
        <form noValidate onSubmit={handleSubmit}>
          <InputField name="name" label="Name" autoComplete="name" />
          <InputField name="email" label="Email" type="email" autoComplete="email" />
          <InputField name="subject" label="Subject" />
          <button type="submit">Submit</button>
        </form>

        {result && (
          <section aria-labelledby="result-title">
            <h2 id="result-title">Submitted data</h2>
            <ShowData data={result} />
          </section>
        )}
      </section>
    </FormContext.Provider>
  );
};