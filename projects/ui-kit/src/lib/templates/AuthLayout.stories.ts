import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import AuthLayout from './AuthLayout.vue';
import Button from '../atoms/Button.vue';
import Input from '../atoms/Input.vue';
import Link from '../atoms/Link.vue';
import FormField from '../molecules/FormField.vue';
import InputPassword from '../molecules/InputPassword.vue';
import Form from '../organisms/Form.vue';

const meta: Meta = {
  title: 'Templates/AuthLayout',
  component: AuthLayout,
  tags: ['autodocs'],
  args: { title: 'Sign in', description: 'Welcome back.' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { AuthLayout, Button, Input, Link, FormField, InputPassword, Form },
    setup: () => ({ args, state: ref({ email: '', password: '' }) }),
    template: `
      <AuthLayout v-bind="args">
        <template #brand>Acme</template>
        <Form v-model="state">
          <FormField name="email" label="Email"><Input v-model="state.email" type="email" autocomplete="email" /></FormField>
          <FormField name="password" label="Password"><InputPassword v-model="state.password" autocomplete="current-password" /></FormField>
          <Button type="submit" block>Sign in</Button>
        </Form>
        <template #footer>New here? <Link href="#sign-up">Create an account</Link></template>
      </AuthLayout>
    `,
  }),
};
