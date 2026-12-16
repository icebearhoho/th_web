import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppProvider } from '../context/AppProvider.jsx';
import { clips, players, stages } from '../data/evidence.js';
import source from './EvidenceSection.jsx?raw';
import { EvidenceSection } from './EvidenceSection.jsx';

const renderSection = (props) =>
  render(
    <AppProvider>
      <EvidenceSection {...props} />
    </AppProvider>
  );

const playerSelect = () => screen.getByRole('combobox', { name: 'Player' });
const stageSelect = () => screen.getByRole('combobox', { name: 'Stage' });
const choose = (select, value) => fireEvent.change(select, { target: { value } });
const pageText = () => screen.getByRole('status').textContent;
const totalPages = (count) => Math.ceil(count / 6) || 1;

describe('EvidenceSection filters', () => {
  it('offers All plus every player, and All plus every stage', () => {
    renderSection();
    const labels = (select) => within(select).getAllByRole('option').map((o) => o.textContent);
    expect(labels(playerSelect())).toEqual(['All players', ...players]);
    expect(labels(stageSelect())).toEqual(['All stages', ...stages]);
  });

  it('starts with every clip and derived pagination', () => {
    renderSection();
    expect(pageText()).toBe(`Page 1 of ${totalPages(clips.length)}`);
  });

  it('shows only the chosen player and recomputes the page count from the filtered list', () => {
    renderSection();
    choose(playerSelect(), 'Himass');

    const expected = clips.filter((clip) => clip.player === 'Himass');
    const shown = screen.getAllByRole('article');
    expect(shown).toHaveLength(Math.min(6, expected.length));
    for (const card of shown) expect(card).toHaveTextContent('Himass');
    expect(pageText()).toBe(`Page 1 of ${totalPages(expected.length)}`);
  });

  it('combines the player and stage filters', () => {
    renderSection();
    choose(playerSelect(), 'TanVuu');
    choose(stageSelect(), stages[0]);

    const expected = clips.filter((clip) => clip.player === 'TanVuu' && clip.stage === stages[0]);
    expect(screen.getAllByRole('article')).toHaveLength(Math.min(6, expected.length));
    expect(pageText()).toBe(`Page 1 of ${totalPages(expected.length)}`);
  });

  it('goes back to page 1 when a filter changes', () => {
    renderSection();
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(pageText()).toMatch(/^Page 2 /);

    choose(playerSelect(), 'Himass');

    expect(pageText()).toMatch(/^Page 1 /);
  });

  it('shows a message instead of an empty grid when nothing matches', () => {
    renderSection({ clips: [{ _id: 'only', title: 'Himass clip', player: 'Himass', stage: stages[0] }] });
    choose(playerSelect(), 'TanVuu');

    expect(screen.getByText('No clips match these filters.')).toBeInTheDocument();
    expect(screen.queryAllByRole('article')).toHaveLength(0);
  });

  it('derives the filtered list while rendering: no effect, no copied state', () => {
    expect(source).not.toMatch(/useEffect/);
    expect(source).not.toMatch(/useState/);
  });
});
