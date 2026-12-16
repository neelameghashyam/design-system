/// <reference types="vite/client" />
import { afterEach, expect, it } from 'vitest';
import { createApp } from 'vue';
import * as publicApi from './index';

afterEach(() => {
  delete document.documentElement.dataset.theme;
});

it('exports every component', () => {
  const files = Object.keys(import.meta.glob('./lib/{atoms,molecules,organisms}/*.vue'));
  const names = files.map((file) => file.split('/').pop()!.replace('.vue', ''));
  expect(names.length).toBeGreaterThan(0);
  expect(Object.keys(publicApi)).toEqual(expect.arrayContaining(names));
});

it('applies the configured theme, and leaves the page alone without one', () => {
  createApp({}).use(publicApi.createCoreUi());
  expect(document.documentElement.dataset.theme).toBeUndefined();

  createApp({}).use(publicApi.createCoreUi({ theme: 'dark' }));
  expect(document.documentElement.dataset.theme).toBe('dark');
});
