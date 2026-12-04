// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { Modal } from './Modal';

describe('UI Components - Molecules - Modal (server side)', () => {
  it('should render on the server without a document', () => {
    expect(typeof document).toBe('undefined');
    expect(() =>
      renderToString(
        <Modal appRootId="root">
          <p>test</p>
        </Modal>
      )
    ).not.toThrow();
  });
});
