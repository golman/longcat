import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml } from '../src/escape.js';

test('escapeHtml экранирует спецсимволы', () => {
  assert.equal(escapeHtml('<b>"x"&\'y\'</b>'), '&lt;b&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/b&gt;');
});

test('escapeHtml приводит значение к строке', () => {
  assert.equal(escapeHtml(42), '42');
});
