import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import Form from './Form.vue';
import Button from '../atoms/Button.vue';
import Checkbox from '../atoms/Checkbox.vue';
import Input from '../atoms/Input.vue';
import Switch from '../atoms/Switch.vue';
import Textarea from '../atoms/Textarea.vue';
import type { FormErrors } from '../internal/form';
import CheckboxGroup from '../molecules/CheckboxGroup.vue';
import Combobox from '../molecules/Combobox.vue';
import DatePicker from '../molecules/DatePicker.vue';
import FileUpload from '../molecules/FileUpload.vue';
import FormField from '../molecules/FormField.vue';
import InputNumber from '../molecules/InputNumber.vue';
import InputPassword from '../molecules/InputPassword.vue';
import InputTags from '../molecules/InputTags.vue';
import RadioGroup from '../molecules/RadioGroup.vue';
import Select from '../molecules/Select.vue';

const meta: Meta = {
  title: 'Organisms/Form',
  component: Form as object,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

/** Submit it empty to see the errors, then fix them one by one. */
export const Default: Story = {
  render: () => ({
    components: { Form, FormField, Input, InputPassword, Button },
    setup: () => ({
      state: ref({ email: '', password: '' }),
      wait,
      validate: ({ email, password }: Record<string, string>): FormErrors => ({
        email: email.includes('@') ? undefined : 'Enter an email address',
        password: password.length < 8 ? 'Use at least 8 characters' : undefined,
      }),
    }),
    template: `
      <Form v-model="state" :validate="validate" @submit="wait" v-slot="{ submitting }">
        <FormField name="email" label="Email" required>
          <Input v-model="state.email" type="email" autocomplete="email" />
        </FormField>
        <FormField name="password" label="Password" required>
          <InputPassword v-model="state.password" autocomplete="new-password" />
        </FormField>
        <Button type="submit" :loading="submitting">Create account</Button>
      </Form>
    `,
  }),
};

/** Every kind of control in one form. It can be filled in with the keyboard alone. */
export const Complete: Story = {
  render: () => ({
    components: {
      Form, FormField, Input, InputPassword, InputNumber, InputTags, Textarea, Select, Combobox, RadioGroup,
      CheckboxGroup, Checkbox, Switch, DatePicker, FileUpload, Button,
    },
    setup: () => ({
      state: ref({
        name: '', country: undefined, role: undefined, plan: 'team', contact: ['email'], seats: 3, start: undefined,
        topics: ['design'], about: '', files: [], updates: true, terms: false,
      }),
      wait,
      countries: ['Austria', 'Finland', 'Portugal'].map((label) => ({ value: label, label })),
      roles: [{ value: 'design', label: 'Designer' }, { value: 'code', label: 'Developer' }],
      plans: [{ value: 'free', label: 'Free' }, { value: 'team', label: 'Team' }],
      channels: [{ value: 'email', label: 'Email' }, { value: 'phone', label: 'Phone' }],
      validate: (state: Record<string, unknown>): FormErrors => ({
        name: state.name ? undefined : 'Enter your name',
        country: state.country ? undefined : 'Choose a country',
        role: state.role ? undefined : 'Choose a role',
        start: state.start ? undefined : 'Choose a date',
        terms: state.terms ? undefined : 'Accept the terms to continue',
      }),
    }),
    template: `
      <Form v-model="state" :validate="validate" @submit="wait" v-slot="{ submitting }">
        <FormField name="name" label="Name" required><Input v-model="state.name" /></FormField>
        <FormField name="country" label="Country" required><Combobox v-model="state.country" :items="countries" /></FormField>
        <FormField name="role" label="Role" required><Select v-model="state.role" :items="roles" /></FormField>
        <FormField name="plan" label="Plan"><RadioGroup v-model="state.plan" :items="plans" /></FormField>
        <FormField name="contact" label="How may we contact you?"><CheckboxGroup v-model="state.contact" :items="channels" /></FormField>
        <FormField name="seats" label="Seats"><InputNumber v-model="state.seats" :min="1" /></FormField>
        <FormField name="start" label="Start" required><DatePicker v-model="state.start" /></FormField>
        <FormField name="topics" label="Topics"><InputTags v-model="state.topics" /></FormField>
        <FormField name="about" label="About you" hint="A few words are enough"><Textarea v-model="state.about" autoresize /></FormField>
        <FormField name="files" label="Documents"><FileUpload v-model="state.files" multiple /></FormField>
        <Switch v-model="state.updates" label="Send me news" />
        <FormField name="terms" label="Terms" required><Checkbox v-model="state.terms" label="I accept the terms" /></FormField>
        <div style="display:flex;gap:8px;">
          <Button type="submit" :loading="submitting">Apply</Button>
          <Button type="reset" variant="ghost">Start over</Button>
        </div>
      </Form>
    `,
  }),
};
