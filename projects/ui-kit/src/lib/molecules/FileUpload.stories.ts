import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import FileUpload from './FileUpload.vue';
import FormField from './FormField.vue';

const meta: Meta = {
  title: 'Molecules/FileUpload',
  component: FileUpload,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

const files = [new File(['x'.repeat(24_000)], 'contract.pdf', { type: 'application/pdf' })];

export const Default: Story = {
  render: (args) => ({
    components: { FileUpload, FormField },
    setup: () => ({ args, empty: ref([]), value: ref(files) }),
    template: '<FileUpload v-bind="args" v-model="empty" hint="PDF, up to 5 MB" accept=".pdf" :max-size="5_000_000" />',
  }),
};

export const WithFiles: Story = {
  render: () => ({
    components: { FileUpload, FormField },
    setup: () => ({ empty: ref([]), value: ref(files) }),
    template: '<FormField label="Attachments"><FileUpload v-model="value" multiple /></FormField>',
  }),
};

export const WithError: Story = {
  render: () => ({
    components: { FileUpload, FormField },
    setup: () => ({ empty: ref([]), value: ref(files) }),
    template: '<FormField label="Contract" error="Add the contract"><FileUpload v-model="empty" /></FormField>',
  }),
};
