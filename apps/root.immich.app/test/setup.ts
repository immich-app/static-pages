import '#lib/app.css';
import { modalManager } from '@immich/ui';
import { afterEach, vi } from 'vitest';

vi.mock('$app/state', () => ({ page: { params: {}, url: new URL('http://localhost/') } }));
vi.mock('$app/navigation', () => ({ goto: vi.fn(), afterNavigate: vi.fn(), replaceState: vi.fn() }));

afterEach(async () => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  await modalManager.closeAll();
});
