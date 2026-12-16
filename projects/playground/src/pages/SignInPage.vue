<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { AuthLayout, Button, Form, FormField, Input, InputPassword, Link } from '@neelameghashyam/ui-kit';

const router = useRouter();
const state = ref({ email: '', password: '' });

const validate = ({ email, password }: typeof state.value) => ({
  email: email.includes('@') ? undefined : 'Enter your email address',
  password: password ? undefined : 'Enter your password',
});
</script>

<template>
  <AuthLayout title="Sign in" description="Any address and password will do.">
    <template #brand>Playground</template>
    <Form v-model="state" :validate="validate" @submit="router.push('/')">
      <FormField name="email" label="Email"><Input v-model="state.email" type="email" autocomplete="email" /></FormField>
      <FormField name="password" label="Password">
        <InputPassword v-model="state.password" autocomplete="current-password" />
      </FormField>
      <Button type="submit" block>Sign in</Button>
    </Form>
    <template #footer><Link to="/">Back to the playground</Link></template>
  </AuthLayout>
</template>
