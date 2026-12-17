import { afterEach, expect, it } from 'vitest';
import '../src/styles/main.scss';

const brand = document.createElement('style');
afterEach(() => brand.remove());

/** The colour a token gives, as the browser computes it. */
function color(token: string) {
  const probe = document.createElement('i');
  probe.style.color = `var(${token})`;
  document.body.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

/** Red, green, blue from 0 to 255, and alpha, whichever way the browser writes the colour. */
function channels(value: string) {
  const numbers = (value.match(/[\d.]+/g) ?? []).map(Number);
  const srgb = value.startsWith('color(');
  const [r, g, b] = numbers.slice(0, 3).map((n) => (srgb ? n * 255 : n));
  return { r, g, b, alpha: numbers[3] ?? 1 };
}

it('derives the shade, the tint and the focus ring from --color-primary', () => {
  const before = ['--color-primary-dark', '--color-primary-light', '--color-focus-ring'].map(color);

  brand.textContent = ':root { --color-primary: rgb(91, 63, 214); }';
  document.head.append(brand);

  const after = ['--color-primary-dark', '--color-primary-light', '--color-focus-ring'].map(color);
  after.forEach((value, i) => expect(value).not.toBe(before[i]));
  // A third darker, almost white, and see-through.
  const dark = channels(after[0]);
  for (const [actual, wanted] of [[dark.r, 61], [dark.g, 42], [dark.b, 143]]) expect(actual).toBeCloseTo(wanted, -1);
  const tint = channels(after[1]);
  for (const channel of [tint.r, tint.g, tint.b]) expect(channel).toBeGreaterThan(225);
  expect(channels(after[2]).alpha).toBeCloseTo(0.3);
});

it('lets an app set a shade itself', () => {
  brand.textContent = ':root { --color-primary: rgb(91, 63, 214); --color-primary-dark: rgb(1, 2, 3); }';
  document.head.append(brand);
  expect(color('--color-primary-dark')).toBe('rgb(1, 2, 3)');
});

it("grows with the reader's font size", async () => {
  const { mount } = await import('@vue/test-utils');
  const { Button } = await import('../src');
  const wrapper = mount(Button, { attachTo: document.body, slots: { default: 'Save' } });
  const height = () => wrapper.element.getBoundingClientRect().height;

  const normal = height();
  document.documentElement.style.fontSize = '20px';
  try {
    expect(height()).toBeCloseTo(normal * 1.25, 0);
  } finally {
    document.documentElement.style.fontSize = '';
    wrapper.unmount();
  }
});

it("lets an app's own CSS win without !important", async () => {
  const { mount } = await import('@vue/test-utils');
  const { Button } = await import('../src');
  const wrapper = mount(Button, { attachTo: document.body, slots: { default: 'Save' } });
  const background = () => getComputedStyle(wrapper.element).backgroundColor;
  const kit = background();

  // Less specific than the kit's own `.cu-button--primary`, and it still wins.
  brand.textContent = 'button { background-color: rgb(1, 2, 3); }';
  document.head.append(brand);
  try {
    expect(kit).not.toBe('rgb(1, 2, 3)');
    // After the colour transition.
    await expect.poll(background).toBe('rgb(1, 2, 3)');
  } finally {
    wrapper.unmount();
  }
});
