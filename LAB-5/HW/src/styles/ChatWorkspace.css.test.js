import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Read from disk: Vitest replaces imported CSS (even with ?raw) by an empty string.
const css = readFileSync(resolve(process.cwd(), 'src/styles/ChatWorkspace.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  ''
); // comments removed, so a comment never ends up inside a selector

// Innermost rules only: [selectors, declarations].
const rules = [...css.matchAll(/([^{}]*)\{([^{}]*)\}/g)].map(([, selector, body]) => [selector, body]);

const rulesFor = (selector) => rules.filter(([selectors]) => selectors.split(',').some((s) => s.trim() === selector));

const channel = (value) => {
  const scaled = value / 255;
  return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

describe('ChatWorkspace.css: container query drawer', () => {
  it('makes the workspace a named inline-size container', () => {
    expect(css).toMatch(/container-type:\s*inline-size/);
    expect(css).toMatch(/container-name:\s*chatWorkspace/);
  });

  it('switches to the stacked drawer with a container query at 600px', () => {
    expect(css).toMatch(/@container chatWorkspace \(max-width:\s*600px\)/);
  });

  it('hides the drawer when collapsed and shows it when open, below 600px', () => {
    expect(css).toMatch(/\.chat-drawer\[data-open="true"\]/);
    expect(rules.some(([selector, body]) => selector.includes('.chat-drawer') && /display:\s*none/.test(body))).toBe(true);
  });

  it('uses no viewport media query for the layout', () => {
    expect(css).not.toMatch(/@media[^{]*max-width/);
  });
});

describe('ChatWorkspace.css: WCAG 2.2 AA', () => {
  it.each(['.drawer-toggle', '.chat-room-button', '.chat-send-btn'])(
    '%s is at least 44 by 44 pixels',
    (selector) => {
      const found = rulesFor(selector);
      expect(found.length).toBeGreaterThan(0);
      expect(found.some(([, body]) => /min-height:\s*44px/.test(body) && /min-width:\s*44px/.test(body))).toBe(true);
    }
  );

  it('keeps the bubble text at a contrast ratio of at least 4.5 to 1', () => {
    const [, body] = rulesFor('.chat-bubble')[0];
    const background = body.match(/background:\s*(#[0-9a-fA-F]{6})/)?.[1];
    const color = body.match(/(?<![-\w])color:\s*(#[0-9a-fA-F]{6})/)?.[1];

    expect(background).toBeDefined();
    expect(color).toBeDefined();
    expect(contrast(background, color)).toBeGreaterThanOrEqual(4.5);
  });
});
