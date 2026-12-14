import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within, userEvent } from '@storybook/test';
import { Textarea } from './index';

const meta: Meta<typeof Textarea> = {
  title: 'Components/Textarea',
  component: Textarea,
  argTypes: {
    placeholder: { control: 'text', description: 'Placeholder text shown when empty' },
    disabled: { control: 'boolean', description: 'Disable the textarea' },
    rows: { control: 'number', description: 'Number of visible text rows' },
    value: { control: 'text', description: 'Controlled value' },
    readOnly: { control: 'boolean', description: 'Make the textarea read-only' },
  },
};

export default meta;
type Story = StoryObj<typeof Textarea>;

export const Default: Story = {
  args: { placeholder: 'Enter your message…' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox');
    await userEvent.type(textarea, 'Hello, world!');
    await expect(textarea).toHaveValue('Hello, world!');
  },
};

export const Filled: Story = {
  args: {
    value: 'This is some pre-filled content inside the textarea.',
    readOnly: true,
  },
};

export const Disabled: Story = {
  args: { placeholder: 'Disabled textarea', disabled: true },
};

export const WithRows: Story = {
  args: { placeholder: 'Taller textarea…', rows: 6 },
};
