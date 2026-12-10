import type { Meta, StoryObj } from "@storybook/react-vite";
import CheckInInputPage from "../components/check-in/checkin_input_page";
import { MantineProvider } from "@mantine/core";
import { BrowserRouter } from "react-router"

const meta = {
    title: "Pages/CheckInInputPage",
    component: CheckInInputPage,
    decorators: [
        (Story) => (
            <BrowserRouter>
                <MantineProvider>
                    <Story />
                </MantineProvider>
            </BrowserRouter>
        )
    ]

} satisfies Meta<typeof CheckInInputPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {

}