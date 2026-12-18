import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { createRoot } from 'react-dom/client';

vi.mock('react-dom/client', () => ({
  createRoot: vi.fn(() => ({
    render: vi.fn(),
    unmount: vi.fn(),
  })),
}));

vi.mock('./App', () => ({
  App: () => null,
}));

describe('main.tsx (React 19 createRoot entry — Ex 0.1)', () => {
  it('mounts the application using createRoot from react-dom/client', async () => {
    const container = document.createElement('div');
    container.id = 'root';
    document.body.appendChild(container);

    const { mountApp } = await import('./main');
    mountApp(container);

    expect(createRoot).toHaveBeenCalledWith(container);
    const rootInstance = vi.mocked(createRoot).mock.results[0]?.value as {
      render: ReturnType<typeof vi.fn>;
    };
    expect(rootInstance.render).toHaveBeenCalledTimes(1);

    container.remove();
  });

  it('throws a descriptive error if the root element is null', async () => {
    const { mountApp } = await import('./main');
    expect(() => mountApp(null)).toThrow(/root/i);
  });

  it('source purges deprecated ReactDOM.render and uses createRoot', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/main.tsx'), 'utf8');
    expect(source).toMatch(/from ['"]react-dom\/client['"]/);
    expect(source).toMatch(/createRoot\(/);
    expect(source).not.toMatch(/ReactDOM\.render/);
  });
});
