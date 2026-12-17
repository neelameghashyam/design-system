import type { Meta, StoryObj } from '@storybook/vue3-vite';
import PageLayout from './PageLayout.vue';
import Button from '../atoms/Button.vue';

const meta: Meta = {
  title: 'Templates/PageLayout',
  component: PageLayout,
  tags: ['autodocs'],
  args: { title: 'People', description: 'Everyone who can sign in to this workspace.' },
};

export default meta;
type Story = StoryObj;

const breadcrumb = [{ label: 'Home', href: '#home' }, { label: 'Settings', href: '#settings' }, { label: 'People' }];

export const Default: Story = {
  render: (args) => ({
    components: { PageLayout, Button },
    setup: () => ({ args, breadcrumb }),
    template: `
      <PageLayout v-bind="args" :breadcrumb="breadcrumb">
        <template #actions><Button icon="plus">Invite</Button></template>
        The content of the page.
      </PageLayout>
    `,
  }),
};
