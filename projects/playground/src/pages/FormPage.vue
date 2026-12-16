<script setup lang="ts">
import { ref } from 'vue';
import {
  Button,
  Checkbox,
  CheckboxGroup,
  Combobox,
  DatePicker,
  FileUpload,
  Form,
  FormField,
  Input,
  InputNumber,
  InputTags,
  PageLayout,
  RadioGroup,
  Select,
  Slider,
  Switch,
  Textarea,
  useToast,
  type DateRange,
  type FormErrors,
} from '@neelameghashyam/ui-kit';

const options = (...labels: string[]) => labels.map((label) => ({ value: label, label }));

const state = ref({
  name: '',
  country: null as string | null,
  role: null as string | null,
  plan: 'Team',
  contact: ['Email'],
  seats: 3 as number | null,
  budget: 40,
  stay: null as DateRange | null,
  topics: ['design'],
  about: '',
  files: [] as File[],
  updates: true,
  terms: false,
});

const toast = useToast();

const validate = ({ name, country, role, stay, terms }: typeof state.value): FormErrors => ({
  name: name.trim() ? undefined : 'Enter your name',
  country: country ? undefined : 'Choose a country',
  role: role ? undefined : 'Choose a role',
  stay: stay?.end ? undefined : 'Choose when you arrive and leave',
  terms: terms ? undefined : 'Accept the terms to continue',
});

async function send() {
  await new Promise((resolve) => setTimeout(resolve, 800));
  toast.add({ title: 'Application sent', variant: 'success' });
}
</script>

<template>
  <PageLayout title="Form" description="Every form control, checked together." narrow>
    <Form v-slot="{ submitting }" v-model="state" :validate="validate" @submit="send">
      <FormField name="name" label="Name" required><Input v-model="state.name" autocomplete="name" /></FormField>
      <FormField name="country" label="Country" required>
        <Combobox v-model="state.country" :items="options('Austria', 'Finland', 'Portugal', 'São Tomé')" />
      </FormField>
      <FormField name="role" label="Role" required>
        <Select v-model="state.role" :items="options('Designer', 'Developer', 'Writer')" />
      </FormField>
      <FormField name="plan" label="Plan"><RadioGroup v-model="state.plan" variant="card" :items="options('Free', 'Team')" /></FormField>
      <FormField name="contact" label="How may we contact you?">
        <CheckboxGroup v-model="state.contact" :items="options('Email', 'Phone', 'Post')" />
      </FormField>
      <FormField name="seats" label="Seats"><InputNumber v-model="state.seats" :min="1" :max="50" /></FormField>
      <FormField name="budget" label="Budget"><Slider v-model="state.budget" /></FormField>
      <FormField name="stay" label="Stay" required><DatePicker v-model="state.stay" range /></FormField>
      <FormField name="topics" label="Topics"><InputTags v-model="state.topics" /></FormField>
      <FormField name="about" label="About you"><Textarea v-model="state.about" autoresize /></FormField>
      <FormField name="files" label="Documents"><FileUpload v-model="state.files" multiple /></FormField>
      <Switch v-model="state.updates" label="Send me news" />
      <FormField name="terms" label="Terms" required><Checkbox v-model="state.terms" label="I accept the terms" /></FormField>
      <div style="display:flex;gap:8px;">
        <Button type="submit" :loading="submitting">Apply</Button>
        <Button type="reset" variant="ghost">Start over</Button>
      </div>
    </Form>
  </PageLayout>
</template>
