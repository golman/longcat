import test from 'node:test';
import assert from 'node:assert/strict';

const renderContext = await import('../src/render-context.js');

test('render-context: initRender stores the canvas context', () => {
  const canvas = {
    getContext() {
      return { id: 'ctx' };
    },
  };
  renderContext.initRender(canvas);
  assert.equal(renderContext.ctx.id, 'ctx');
});
