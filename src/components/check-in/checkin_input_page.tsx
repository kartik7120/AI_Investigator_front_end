import {
    Accordion,
    Button,
    Card,
    Container,
    Group,
    Stack,
    Text,
    TextInput,
    Title,
} from "@mantine/core";

import {
    ArrowRight,
    BriefcaseBusiness,
    ChevronRight,
    LogIn,
    PlaneTakeoff,
    ShieldCheck,
    UserRound,
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router";

const journeySteps = [
    {
        icon: BriefcaseBusiness,
        time: "3-4 hours",
        title: "PASSPORT & VISA",
        description:
            "At most airports you need to arrive 3 hours before departure, but it can be up to 4 hours at some airports, so please check your ticket for the best time to arrive for your journey.",
    },
    {
        icon: ShieldCheck,
        time: "90 minutes",
        title: "PASSPORT CONTROL",
        description:
            "Go through passport control and security no later than 90 minutes before departure.",
    },
    {
        icon: PlaneTakeoff,
        time: "60 minutes",
        title: "BOARDING",
        description:
            "Be ready at the gate to board if you're flying in Premium or Economy Class.",
    },
    {
        icon: UserRound,
        time: "45 minutes",
        title: "BOARDING",
        description:
            "Be at the boarding gate 45 minutes before departure if you're flying in First Class or Business Class.",
    },
];

const faqs = [
    "What is online check-in? When and where can I use it?",
    "Can I use online check-in for other passengers in my travelling party?",
    "If I check in online, when do I need to arrive at the airport?",
    "Can I provide my Known Traveller Number before travelling to or from the USA?",
];

async function performCheckIn(bookingReference: string, lastName: string) {


}

export default function CheckInInputPage() {

    const [lastName, setLastName] = useState("");
    const [bookingReference, setBookingReference] = useState("");

    const navigate = useNavigate();

    const handleRetrieveBooking = () => {
        // Connect this to your booking retrieval API/store.
        console.log("Retrieve booking");

        navigate("/checkin");
    };

    return (
        <div className="min-h-screen bg-[#191c1d] text-[#d8d2ca]">
            {/* ================= HEADER ================= */}
            <header className="bg-[#1d2021]">
                <Container size={1180} className="py-5">
                    <Text
                        size="xs"
                        fw={700}
                        className="tracking-[0.35em] text-[#aaa39b]"
                    >
                        MANAGE YOUR BOOKING
                    </Text>

                    <Title
                        order={1}
                        className="mt-2 font-serif text-[32px] font-normal tracking-tight text-[#ddd7cf]"
                    >
                        Online check-in
                    </Title>
                </Container>
            </header>

            {/* ================= TOP CONTENT ================= */}
            <section className="bg-[#1d2021] pb-8">
                <Container size={1180}>
                    <Stack gap={16}>
                        {/* Retrieve booking */}
                        <Card
                            radius="sm"
                            padding="lg"
                            className="border-0 "
                        >
                            <Group justify="space-between" mb="md">
                                <Text size="sm" fw={600} >
                                    Retrieve your booking
                                </Text>
                            </Group>

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_1fr_1fr]">
                                <TextInput
                                    placeholder="Booking reference"
                                    size="md"
                                    classNames={{
                                        input:
                                            "h-11 border-[#3b3e3f] bg-[#191b1c] text-[#ddd7cf] placeholder:text-[#8d8984]",
                                    }}
                                    value={bookingReference}
                                    onChange={(event) =>
                                        setBookingReference(event.currentTarget.value)
                                    }
                                />

                                <TextInput
                                    placeholder="Last name"
                                    size="md"
                                    classNames={{
                                        input:
                                            "h-11 border-[#3b3e3f] bg-[#191b1c] text-[#ddd7cf] placeholder:text-[#8d8984]",
                                    }}
                                    value={lastName}
                                    onChange={(event) => setLastName(event.currentTarget.value)}
                                />

                                <Button
                                    onClick={handleRetrieveBooking}
                                    size="md"
                                    radius="sm"
                                    className="h-11 bg-[#c8102e] text-white hover:bg-[#a90c25]"
                                >
                                    Retrieve booking
                                </Button>
                            </div>
                        </Card>

                        {/* Check-in information */}
                        <Card
                            radius="sm"
                            padding="lg"
                            className="border-0"
                        >
                            <Title
                                order={3}
                                className="mb-2 text-[15px] font-semibold"
                            >
                                Check in online and save time at the airport
                            </Title>

                            <Text
                                size="xs"
                                className="max-w-[1050px] leading-[1.7]"
                            >
                                You can check-in online 48 hours ahead of your flight. Add
                                your Emirates Skywards membership number to earn Miles on
                                your trip. Select your favourite seat, take advantage of any
                                last-minute upgrade options, and plan your journey to save
                                time at the airport.
                            </Text>

                            <Text
                                size="xs"
                                mt="sm"
                                className="max-w-[1050px] leading-[1.7]"
                            >
                                When you check-in online, you can download your mobile
                                boarding pass to your phone, Emirates App or Wallet app.
                                Simply present your boarding pass on your phone, instead of
                                reaching for your travel documents at the airport.
                            </Text>
                        </Card>
                    </Stack>
                </Container>
            </section>

            {/* ================= JOURNEY ================= */}
            <section className="bg-[#181b1c] py-14">
                <Container size={1180}>
                    <Title
                        order={2}
                        className="mb-3 text-[19px] font-normal text-[#cfc9c2]"
                    >
                        Your journey through the airport
                    </Title>

                    <Text
                        size="xs"
                        className="max-w-[1120px] leading-[1.7] text-[#8f8b86]"
                    >
                        At the airport, it's easy and quick to drop your bags at our self
                        check-in kiosks or you can go to our desks. If you are departing
                        from Dubai, you can drop off your bags 24 hours before departure,
                        or 12 hours before departure if you're flying to the US. All
                        passengers in the booking must be present at check-in and baggage
                        drop. It's not possible to check in or drop bags on behalf of
                        another passenger.
                    </Text>

                    <Text
                        size="xs"
                        mt="5"
                        className="max-w-[1120px] leading-[1.7] text-[#8f8b86]"
                    >
                        At most airports you need to arrive 3 hours before departure.
                        However, currently it can be up to 4 hours at some airports, so
                        please check your ticket for the best time to arrive for your
                        journey.
                    </Text>

                    {/* Journey cards */}
                    <div className="mt-7 grid grid-cols-1 border border-[#363a3b] md:grid-cols-4">
                        {journeySteps.map((step, index) => {
                            const Icon = step.icon;

                            return (
                                <div
                                    key={step.title + index}
                                    className={`relative min-h-[255px] border-[#363a3b] p-5 ${index !== journeySteps.length - 1
                                        ? "border-b md:border-b-0 md:border-r"
                                        : ""
                                        }`}
                                >
                                    <Icon
                                        size={34}
                                        strokeWidth={1.5}
                                        className="mb-3 text-[#aaa39b]"
                                    />

                                    <div className="text-[19px] font-medium text-[#d3cdc5]">
                                        {step.time}
                                    </div>

                                    <div className="mt-2 text-[8px] font-bold tracking-[0.35em] text-[#aaa39b]">
                                        {step.title}
                                    </div>

                                    <Text
                                        size="xs"
                                        className="mt-7 leading-[1.65] text-[#918d88]"
                                    >
                                        {step.description}
                                    </Text>

                                    {/* Chevron between cards */}
                                    {index !== journeySteps.length - 1 && (
                                        <div className="absolute -right-[11px] top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rotate-45 border-r border-t border-[#363a3b] bg-[#181b1c] md:block" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </Container>
            </section>

            {/* ================= FAQ ================= */}
            <section className="bg-[#1d2021] py-10">
                <Container size={1180}>
                    <Text
                        size="xs"
                        fw={700}
                        className="tracking-[0.35em] text-[#aaa39b]"
                    >
                        ONLINE CHECK IN
                    </Text>

                    <Title
                        order={2}
                        className="mb-5 mt-3 text-[19px] font-normal text-[#cfc9c2]"
                    >
                        FREQUENTLY ASKED QUESTIONS
                    </Title>

                    <Accordion
                        variant="separated"
                        chevronPosition="right"
                        classNames={{
                            item: "border border-[#383b3c] bg-[#191b1c]",
                            control:
                                "min-h-[52px] bg-[#191b1c] px-4 text-[#aaa39b] hover:bg-[#202324]",
                            label: "text-[13px]",
                            chevron: "text-[#c8102e]",
                            panel: "bg-[#191b1c] px-4 pb-5 text-[#918d88]",
                        }}
                    >
                        {faqs.map((faq, index) => (
                            <Accordion.Item value={`faq-${index}`} key={faq}>
                                <Accordion.Control>{faq}</Accordion.Control>

                                <Accordion.Panel>
                                    <Text size="sm" className="leading-7">
                                        Online check-in allows you to complete the check-in
                                        process before reaching the airport. Availability and
                                        requirements may vary depending on your route and
                                        airport.
                                    </Text>
                                </Accordion.Panel>
                            </Accordion.Item>
                        ))}
                    </Accordion>
                </Container>
            </section>
        </div>
    );
}