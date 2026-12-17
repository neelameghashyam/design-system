import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import FieldGroup from './FieldGroup.vue';
import Input from '../atoms/Input.vue';
import Button from '../atoms/Button.vue';
import Select from './Select.vue';

const meta: Meta = {
  title: 'Molecules/FieldGroup',
  component: FieldGroup,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    components: { FieldGroup, Input, Button, Select },
    setup: () => ({ currency: ref('eur'), currencies: [{ value: 'eur', label: 'EUR' }, { value: 'usd', label: 'USD' }] }),
    template: '<FieldGroup aria-label="Invite link"><Input model-value="https://example.com/join" aria-label="Link" /><Button variant="outline">Copy</Button></FieldGroup>',
  }),
};

export const WithSelect: Story = {
  render: () => ({
    components: { FieldGroup, Input, Button, Select },
    setup: () => ({ currency: ref('eur'), currencies: [{ value: 'eur', label: 'EUR' }, { value: 'usd', label: 'USD' }] }),
    template: `
      <FieldGroup aria-label="Amount">
        <Select v-model="currency" :items="currencies" aria-label="Currency" style="width:100px;" />
        <Input aria-label="Amount" placeholder="0.00" />
      </FieldGroup>
    `,
  }),
};
