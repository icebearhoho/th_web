import { useId } from 'react';
import { useFormContext } from './FormContext.js';
import styles from './InputField.module.css';

export const InputField = ({ name, label, ...props }) => {
  const { values, errors, handleChange } = useFormContext();

  // useId() per field: every input gets its own stable id, no useEffect needed.
  const id = useId();
  const errorId = `${id}-error`;
  const error = errors[name];

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        value={values[name]}
        onChange={handleChange}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && (
        <span id={errorId} role="alert" className={styles.error}>
          {error}
        </span>
      )}
    </div>
  );
};