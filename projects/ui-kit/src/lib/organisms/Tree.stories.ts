import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import type { TreeNode } from './Tree.vue';
import Tree from './Tree.vue';

const meta: Meta = {
  title: 'Organisms/Tree',
  component: Tree as object,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

const items: TreeNode[] = [
  {
    value: 'src',
    label: 'src',
    children: [
      { value: 'app', label: 'App.vue', icon: 'file' },
      { value: 'pages', label: 'pages', children: [{ value: 'home', label: 'Home.vue', icon: 'file' }] },
    ],
  },
  { value: 'remote', label: 'Loads when opened', lazy: true },
  { value: 'readme', label: 'README.md', icon: 'file' },
  { value: 'secret', label: 'secrets.txt', icon: 'file', disabled: true },
];

const loadChildren = async () => {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return [{ value: 'late', label: 'Late.vue', icon: 'file' as const }];
};

export const Default: Story = {
  render: (args) => ({
    components: { Tree },
    setup: () => ({ args, items, loadChildren, value: ref('app'), several: ref(['app', 'readme']), expanded: ref(['src']) }),
    template: '<Tree v-bind="args" v-model="value" v-model:expanded="expanded" :items="items" :load-children="loadChildren" label="Files" />',
  }),
};

export const Multiple: Story = {
  render: () => ({
    components: { Tree },
    setup: () => ({ items, loadChildren, value: ref('app'), several: ref(['app', 'readme']), expanded: ref(['src']) }),
    template: '<Tree v-model="several" v-model:expanded="expanded" :items="items" multiple label="Files" />',
  }),
};
