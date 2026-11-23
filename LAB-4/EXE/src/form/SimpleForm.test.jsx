import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SimpleForm } from './SimpleForm.jsx';

function fill(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function submit() {
  fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
}

describe('Exercise 1.3 — synchronous form engine', () => {
  it('renders labelled inputs and no errors before the first submit', () => {
    render(<SimpleForm />);

    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Subject')).toBeInTheDocument();
    expect(screen.queryAllByRole('alert')).toHaveLength(0);
    expect(screen.queryByRole('region', { name: 'Submitted data' })).not.toBeInTheDocument();
  });

  it('links each error to its input with aria-invalid and aria-describedby', () => {
    render(<SimpleForm />);
    submit();

    expect(screen.getAllByRole('alert')).toHaveLength(3);

    const name = screen.getByLabelText('Name');
    expect(name).toHaveAttribute('aria-invalid', 'true');
    const errorId = name.getAttribute('aria-describedby');
    expect(document.getElementById(errorId)).toHaveTextContent('Name is required');
  });

  it('shows the format error for a malformed email', () => {
    render(<SimpleForm />);
    fill('Email', 'nope');
    submit();

    const errorId = screen.getByLabelText('Email').getAttribute('aria-describedby');
    expect(document.getElementById(errorId)).toHaveTextContent('Enter a valid email address');
  });

  it('updates errors on the same keystroke (derived in render, no effect)', () => {
    render(<SimpleForm />);
    submit();
    fill('Name', 'Ada Lovelace');

    expect(screen.getAllByRole('alert')).toHaveLength(2);
    expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'false');
    expect(screen.getByLabelText('Name')).not.toHaveAttribute('aria-describedby');
  });

  it('shows the submitted data as a definition list after a valid submit', () => {
    render(<SimpleForm />);
    fill('Name', 'Ada Lovelace');
    fill('Email', 'ada@example.com');
    fill('Subject', 'Analytical engine');
    submit();

    expect(screen.queryAllByRole('alert')).toHaveLength(0);
    const region = screen.getByRole('region', { name: 'Submitted data' });
    expect(within(region).getByText('email').nextElementSibling).toHaveTextContent(
      'ada@example.com'
    );
    expect(within(region).getByText('name').nextElementSibling).toHaveTextContent('Ada Lovelace');
  });
});