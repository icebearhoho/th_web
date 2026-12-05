import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import '@testing-library/jest-dom/vitest';
import App from './App';

afterEach(cleanup);

describe('HW3: Esports Fair-Play Appeal Tribunal', () => {
  it('renders Himass dossier with DISPROPORTIONATE matrix and validates appeal form synchronously', () => {
    render(
      <MemoryRouter initialEntries={['/dossier/himass']}>
        <App slaDeadline={Date.now() + 300000} />
      </MemoryRouter>
    );

    expect(screen.getByText('Dossier: Himass')).toBeInTheDocument();
    expect(screen.getByTestId('matrix-status')).toHaveTextContent('2.00x (DISPROPORTIONATE)');

    const submitBtn = screen.getByRole('button', { name: 'Submit Official Appeal' });
    expect(submitBtn).toBeDisabled();

    fireEvent.change(screen.getByLabelText('VOD / Evidence URL'), {
      target: { value: 'https://clips.twitch.tv/himass-evidence' },
    });
    fireEvent.change(screen.getByLabelText('Appeal Statement'), {
      target: { value: 'Penalty is 2x the standard baseline for this infraction.' },
    });

    expect(submitBtn).toBeEnabled();
    fireEvent.click(submitBtn);

    expect(screen.getByTestId('submitted-appeal')).toHaveTextContent('himass');
  });

  it('navigates to TanVuu dossier with STANDARD matrix', () => {
    render(
      <MemoryRouter initialEntries={['/dossier/tanvuu']}>
        <App slaDeadline={Date.now() + 300000} />
      </MemoryRouter>
    );

    expect(screen.getByText('Dossier: TanVuu')).toBeInTheDocument();
    expect(screen.getByTestId('matrix-status')).toHaveTextContent('1.00x (STANDARD)');
  });
});
