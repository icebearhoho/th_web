import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import SwipeDeck from './components/SwipeDeck';

describe('HW2: Interactive Card-Swipe Deck', () => {
  it('handles keyboard swipe, LIFO undo, and asymmetric derived score', () => {
    render(<SwipeDeck />);
    const deck = screen.getByLabelText('Interactive Card-Swipe Deck');

    expect(screen.getByTestId('derived-score')).toHaveTextContent('0');

    // ArrowRight -> LIKE (+10)
    fireEvent.keyDown(deck, { key: 'ArrowRight' });
    expect(screen.getByTestId('derived-score')).toHaveTextContent('10');

    // ArrowLeft -> PASS (-5) => 5
    fireEvent.keyDown(deck, { key: 'ArrowLeft' });
    expect(screen.getByTestId('derived-score')).toHaveTextContent('5');

    // Backspace -> LIFO Undo => 10
    fireEvent.keyDown(deck, { key: 'Backspace' });
    expect(screen.getByTestId('derived-score')).toHaveTextContent('10');
  });
});
