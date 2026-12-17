import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Input from './Input.vue';

const meta: Meta<typeof Input> = {
  title: 'Atoms/Input',
  component: Input,
  tags: ['autodocs'],
  args: { placeholder: 'Enter text…' },
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
  render: (args) => ({
    components: { Input },
    setup: () => ({ args }),
    template: '<Input v-bind="args" aria-label="Name" />',
  }),
};

export const WithError: Story = {
  args: { error: 'This field is required' },
  render: (args) => ({
    components: { Input },
    setup: () => ({ args }),
    template: '<Input v-bind="args" aria-label="Name" />',
  }),
};

export const IconsAndSizes: Story = {
  render: () => ({
    components: { Input },
    template: `
      <div style="display:grid; gap:12px; max-width:320px;">
        <Input size="sm" icon="search" aria-label="Search" placeholder="Small" />
        <Input icon="user" aria-label="User name" placeholder="Medium" />
        <Input size="lg" loading aria-label="Address" placeholder="Large, loading" />
        <Input aria-label="Website" placeholder="example.com"><template #prefix>https://</template></Input>
        <Input disabled aria-label="Plan" model-value="Not editable" />
      </div>
    `,
  }),
};
