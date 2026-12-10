import type { Meta, StoryObj } from "@storybook/react-vite";
import Polling from "../components/payments/polling";

const meta = {
    title: "Polling",
    component: Polling,
    parameters: {
        layout: "fullscreen",
    }
} satisfies Meta<typeof Polling>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
}