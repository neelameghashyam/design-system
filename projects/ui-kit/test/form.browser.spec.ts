import { composeStories } from '@storybook/vue3-vite';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import * as v from 'valibot';
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { page, userEvent, type Locator } from 'vitest/browser';
import type { Component } from 'vue';
import * as kit from '../src';
import * as stories from '../src/lib/organisms/Form.stories';

enableAutoUnmount(afterEach);

const components = kit as unknown as Record<string, Component>;
const press = (keys: string) => userEvent.keyboard(keys);
const button = (name: string) => page.getByRole('button', { name });
const field = (name: string) => page.getByRole('textbox', { name });

const schema = v.object({
  email: v.pipe(v.string(), v.email('Enter an email address')),
  address: v.object({ city: v.pipe(v.string(), v.trim(), v.nonEmpty('Enter a city')) }),
});

const start = (props: Record<string, unknown> = {}) => {
  const onSubmit = vi.fn();
  const wrapper = mount(
    {
      components,
      data: () => ({ state: { email: '', address: { city: '' } } }),
      computed: { props: () => ({ schema, onSubmit, ...props }) },
      template: `
        <Form ref="form" v-model="state" v-bind="props">
          <FormField name="email" label="Email"><Input v-model="state.email" /></FormField>
          <FormField name="address.city" label="City"><Input v-model="state.address.city" /></FormField>
          <Button type="submit">Save</Button>
          <Button type="reset">Reset</Button>
        </Form>`,
    },
    { attachTo: document.body }
  );
  const form = wrapper.vm.$refs.form as {
    setErrors: (errors: kit.FormErrors) => void;
    validate: () => Promise<boolean>;
    reset: (state?: object) => void;
  };
  return { onSubmit, wrapper, form };
};

it('shows errors on submit, then removes each one as it is fixed', async () => {
  const { onSubmit } = start();
  await field('City').fill('Porto');
  await expect.element(field('Email')).not.toHaveAttribute('aria-invalid');

  await button('Save').click();
  await expect.element(field('Email')).toHaveFocus();
  await expect.element(field('Email')).toHaveAccessibleDescription('Enter an email address');
  await expect.element(field('City')).not.toHaveAttribute('aria-invalid');

  await field('City').fill(''); // wrong again, but not submitted yet
  await field('Email').fill('ada@example.com');
  await expect.element(field('Email')).not.toHaveAttribute('aria-invalid');
  await expect.element(field('City')).not.toHaveAttribute('aria-invalid');
  expect(onSubmit).not.toHaveBeenCalled();

  await button('Save').click();
  await expect.element(field('City')).toHaveFocus();
  await field('City').fill(' Porto ');
  await press('{Enter}');
  // What the schema returns, so trimmed.
  expect(onSubmit).toHaveBeenCalledWith({ email: 'ada@example.com', address: { city: 'Porto' } });
});

it('submits once while the first is still running', async () => {
  let finish!: () => void;
  const onSubmit = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  start({ schema: undefined, onSubmit });
  await button('Save').click();
  await button('Save').click();
  expect(onSubmit).toHaveBeenCalledOnce();
  finish();
  await expect.poll(() => document.querySelector('form')!.ariaBusy).toBeNull();
  await button('Save').click();
  expect(onSubmit).toHaveBeenCalledTimes(2);
});

it('can be submitted again after the app failed', async () => {
  const fail = vi.fn(() => Promise.reject(new Error('offline')));
  const errorHandler = vi.fn();
  mount(
    { components, setup: () => ({ fail }), template: '<Form :model-value="{}" @submit="fail"><Button type="submit">Save</Button></Form>' },
    { attachTo: document.body, global: { config: { errorHandler } } }
  );
  await button('Save').click();
  await button('Save').click();
  expect(fail).toHaveBeenCalledTimes(2);
  expect(errorHandler).toHaveBeenCalledTimes(2);
});

it('keeps the errors of a server until that field changes', async () => {
  const { form } = start();
  await field('Email').fill('ada@example.com');
  form.setErrors({ email: 'Already taken' });
  await expect.element(field('Email')).toHaveFocus();
  await field('City').fill('Porto');
  await expect.element(field('Email')).toHaveAccessibleDescription('Already taken');
  await field('Email').fill('grace@example.com');
  await expect.element(field('Email')).not.toHaveAttribute('aria-invalid');
});

it('resets to the first state, or to one that was saved', async () => {
  const { form } = start();
  await field('City').fill('Porto');
  await button('Save').click();
  await expect.element(field('Email')).toHaveAttribute('aria-invalid');
  await button('Reset').click();
  await expect.element(field('City')).toHaveValue('');
  await expect.element(field('Email')).not.toHaveAttribute('aria-invalid');

  form.reset({ email: 'ada@example.com', address: { city: 'Lisbon' } });
  await expect.element(field('City')).toHaveValue('Lisbon');
  await field('City').fill('Faro');
  await button('Reset').click();
  await expect.element(field('City')).toHaveValue('Lisbon');
  expect(await form.validate()).toBe(true);
});

it('ignores an old check that finishes after a newer one', async () => {
  const finish: ((errors: kit.FormErrors) => void)[] = [];
  const { form } = start({ schema: undefined, validate: () => new Promise((resolve) => finish.push(resolve)) });
  const first = form.validate();
  const second = form.validate();
  await expect.poll(() => finish.length).toBe(2);
  finish[1]({});
  finish[0]({ email: 'Old news' });
  await Promise.all([first, second]);
  await expect.element(field('Email')).not.toHaveAttribute('aria-invalid');
});

it('warns about an error that no field can show', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  start({ schema: undefined, validate: () => ({ 'address.zip': 'Enter a code' }) });
  await button('Save').click();
  await expect.poll(() => warn.mock.calls.flat().join()).toContain('"address.zip"');
  warn.mockRestore();
});

/** Presses Tab until `target` has focus, which proves people can get there. */
async function tabTo(target: Locator) {
  for (let i = 0; i < 20 && document.activeElement !== target.element(); i++) await press('{Tab}');
  await expect.element(target).toHaveFocus();
}

describe('a form with every control', () => {
  it('can be filled in and sent with the keyboard alone', async () => {
    const { Complete } = composeStories(stories);
    mount(Complete as Component, { attachTo: document.body });

    await tabTo(field('Name'));
    await press('Ada{Enter}');
    await expect.element(page.getByRole('combobox', { name: 'Country' })).toHaveFocus();
    await press('por{ArrowDown}{Enter}{Tab}');
    await expect.element(page.getByRole('combobox', { name: 'Role' })).toHaveFocus();
    await press('{Enter}');
    await expect.element(page.getByRole('option', { name: 'Designer' })).toHaveFocus();
    await press('{ArrowDown}');
    await expect.element(page.getByRole('option', { name: 'Developer' })).toHaveFocus();
    await press('{Enter}');
    await expect.element(page.getByRole('combobox', { name: 'Role' })).toHaveTextContent('Developer');
    await tabTo(page.getByRole('group', { name: 'Start' }).getByRole('spinbutton').first());
    await press('03122026');
    await tabTo(page.getByRole('checkbox', { name: /I accept/ }));
    await press('[Space]');
    await tabTo(button('Apply'));
    await press('{Enter}');
    await expect.element(button('Apply')).toHaveAttribute('aria-busy', 'true');
    expect(document.querySelectorAll('[data-invalid]')).toHaveLength(0);
  });

  it('goes to each kind of control that needs fixing', async () => {
    const { Complete } = composeStories(stories);
    mount(Complete as Component, { attachTo: document.body });
    await button('Apply').click();
    await expect.element(field('Name')).toHaveFocus();
    expect([...document.querySelectorAll('[data-invalid] label')].map((label) => label.textContent?.replace('*', '').trim())).toEqual(
      ['Name', 'Country', 'Role', 'Start', 'Terms', 'I accept the terms']
    );
    await button('Start over').click();
    await expect.poll(() => document.querySelectorAll('[data-invalid]').length).toBe(0);
  });
});

it('types what submit gets', () => {
  type Schema = typeof schema;
  expectTypeOf<Schema>().toExtend<kit.FormSchema<v.InferOutput<Schema>>>();
});
