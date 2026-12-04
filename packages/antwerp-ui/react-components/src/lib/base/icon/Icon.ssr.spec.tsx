// @vitest-environment node
import { ensureSvgLoaded } from './Icon';

describe('UI Components - Base - Icon (server side)', () => {
  it('should not try to load the SVG sprite when there is no document', async () => {
    expect(typeof document).toBe('undefined');
    await expect(ensureSvgLoaded()).resolves.toBeUndefined();
  });
});
