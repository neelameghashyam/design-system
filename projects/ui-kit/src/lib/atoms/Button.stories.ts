import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Button from './Button.vue';

const meta: Meta<typeof Button> = {
  title: 'Atoms/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'outline', 'ghost', 'danger'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  args: { variant: 'primary', size: 'md', disabled: false, loading: false },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  render: (args) => ({
    components: { Button },
    setup: () => ({ args }),
    template: '<Button v-bind="args">Click me</Button>',
  }),
};

export const AllVariants: Story = {
  render: () => ({
    components: { Button },
    template: `
      <div style="display:flex; gap:12px; flex-wrap:wrap;">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
      </div>
    `,
  }),
};

export const Loading: Story = {
  args: { loading: true },
  render: (args) => ({
    components: { Button },
    setup: () => ({ args }),
    template: '<Button v-bind="args">Saving…</Button>',
  }),
};

export const WithIcons: Story = {
  render: () => ({
    components: { Button },
    template: `
      <div style="display:flex; gap:12px; flex-wrap:wrap; align-items:center;">
        <Button icon="plus">New project</Button>
        <Button trailing-icon="arrow-right" variant="soft">Continue</Button>
        <Button icon="more" square variant="outline" aria-label="More actions" />
        <Button variant="link" href="#">Learn more</Button>
      </div>
    `,
  }),
};

export const SizesAndBlock: Story = {
  render: () => ({
    components: { Button },
    template: `
      <div style="display:grid; gap:12px; max-width:320px; justify-items:start;">
        <Button size="sm">Small</Button>
        <Button>Medium</Button>
        <Button size="lg">Large</Button>
        <Button block>Full width</Button>
      </div>
    `,
  }),
};
