import type { Meta, StoryObj } from '@storybook/react';
import { VideoPreviewCard } from './VideoPreviewCard';

const meta: Meta<typeof VideoPreviewCard> = {
  title: 'Uploader/VideoPreviewCard',
  component: VideoPreviewCard,
};
export default meta;

type Story = StoryObj<typeof VideoPreviewCard>;

export const Basic: Story = {
  args: {
    src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    fileName: 'flower.mp4',
    duration: 9,
    sizeBytes: 1024 * 1024 * 5,
    resolution: { width: 1280, height: 720 },
  },
};
