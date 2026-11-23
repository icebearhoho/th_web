const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Pure function over ALL values (so cross-field rules can be added later).
// Never mutates `values`; returns {} when everything is valid.
export function validateForm(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = 'Name is required';
  }

  if (!values.email.trim()) {
    errors.email = 'Email is required';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address';
  }

  if (!values.subject.trim()) {
    errors.subject = 'Subject is required';
  } else if (values.subject.trim().length < 5) {
    errors.subject = 'Subject must be at least 5 characters';
  }

  return errors;
}