import { useState } from 'react';
import { FormContext } from './FormContext.js';
import { InputField } from './InputField.jsx';
import { validateForm } from './validateForm.js';

const initialValues = { name: '', email: '', subject: '' };

export const SimpleForm = () => {
  const [values, setValues] = useState(initialValues);
  const [submitted, setSubmitted] = useState(false);

  // Derived during render: no useEffect, no extra render pass.
  const errors = validateForm(values);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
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
      </section>
    </FormContext.Provider>
  );
};