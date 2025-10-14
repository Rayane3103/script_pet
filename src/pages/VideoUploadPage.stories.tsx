import type { Meta, StoryObj } from '@storybook/react';
import { VideoUploadPage } from './VideoUploadPage';

const meta: Meta<typeof VideoUploadPage> = {
  title: 'Pages/VideoUploadPage',
  component: VideoUploadPage,
};
export default meta;

type Story = StoryObj<typeof VideoUploadPage>;

export const UploadFlow: Story = { args: {} };
