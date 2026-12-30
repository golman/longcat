import test from 'node:test';
import assert from 'node:assert/strict';

const { initRender } = await import('../src/render-context.js');
const renderContext = await import('../src/render-context.js');

test('render-context: initRender stores the canvas context', async () => {
  const canvas = {
    getContext() {
      return { id: 'ctx' };
    },
  };
  initRender(canvas);
  assert.equal(renderContext.ctx.id, 'ctx');
});
