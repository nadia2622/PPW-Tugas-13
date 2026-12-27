import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import renderer from 'react-test-renderer';
import { createServer } from 'vite';

test('Draf AI perlu diterapkan, diperiksa dan disimpan terpisah', async t => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true } });
  t.after(() => vite.close());
  const { default: Form } = await vite.ssrLoadModule('/src/components/CharacterForm.jsx');
  const { aiApi } = await vite.ssrLoadModule('/src/utils/api.js');
  const draft = { nama: 'Togog', sebutan: 'Sang Pamong', watak: 'Bijaksana' };
  t.mock.method(aiApi, 'createCharacterDraft', async () => ({ draft, needsReview: true, fallbackFields: [] }));
  const saved = [];
  let view;
  const act = renderer.act;
  await act(async () => {
    view = renderer.create(React.createElement(Form, { isOpen: true, onAddCharacter: data => saved.push(data), onClose() {} }));
  });
  t.after(() => view.unmount());
  const find = props => view.root.findByProps(props);
  const click = label => act(async () => {
    const button = view.root.findAllByType('button').find(b => b.children.includes(label));
    await button.props.onClick();
  });
  const submit = () => act(async () => { await find({ id: 'form-tambah-tokoh' }).props.onSubmit({ preventDefault() {} }); });
  await act(async () => { find({ id: 'ai-character-text' }).props.onChange({ target: { value: 'Togog adalah pamong.' } }); });
  const generate = view.root.findAllByType('button').find(b => b.findAllByType('i').some(i => i.props.className.includes('bi-stars')));
  await act(async () => { await generate.props.onClick(); });
  assert.equal(find({ name: 'nama' }).props.value, '');
  await click('Terapkan ke Form');
  assert.equal(find({ name: 'nama' }).props.value, 'Togog');
  assert.equal(find({ type: 'submit' }).props.disabled, true);
  await submit();
  assert.equal(saved.length, 0);
  await act(async () => { find({ name: 'nama' }).props.onChange({ target: { name: 'nama', value: 'Togog Uji' } }); });
  await act(async () => { find({ type: 'checkbox' }).props.onChange({ target: { checked: true } }); });
  assert.equal(find({ type: 'submit' }).props.disabled, false);
  assert.equal(saved.length, 0);
  await submit();
  assert.equal(saved.length, 1);
  assert.equal(saved[0].nama, 'Togog Uji');
});
