
import { Button, Tabs } from "@mantine/core";
import { useBearStore } from "../../store/store";
import { useEffect, useState } from "react";
import classes from "./Demo.module.css";
import { BASE_URL } from "../../contants";
import { useMutation, useQueries } from "@tanstack/react-query";
import AddonCard from "./AddOneCard";
import type { Flight } from "../../utils/useFulInterfaces";
import TripSummary from "./TripSummary";
import { useNavigate } from "react-router";

export interface SSRDto {
    id: number;
    type: string;
    quantity: number;
    fareType: string;
    price: number;
    flightID: number;
}

export interface BookingDraftSSRRequest {
    draftFlightId: number;
    ssrId: number;
    quantity: number;
}

async function fetchFlightSSR(
    flightId: string,
    fareType: string
): Promise<SSRDto[]> {
    const resp = await fetch(`${BASE_URL}/getFlightSSRs`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            flightID: flightId,
            fareType,
        }),
    });

    if (!resp.ok) {
        throw new Error(
            `Failed to fetch SSR data (${resp.status})`
        );
    }

    return resp.json();
}

async function setBookingDraftSSRs(
    sessionID: string,
    SSRs: SSRDto[]
): Promise<void> {
    const resp = await fetch(
        `${BASE_URL}/bookingDraft/${sessionID}/ssrs`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(
                SSRs.map((ssr) => ({
                    ssrID: ssr.id,
                    draftFlightId: ssr.flightID,
                    quantity: ssr.quantity,
                })),
            ),
        }
    );

    if (!resp.ok) {
        throw new Error(
            `Failed to save booking draft SSRs (${resp.status})`
        );
    }
}

export default function AddOnPageTabs() {
    // Zustand store
    const flights = useBearStore((state) => state.flights);
    const sessionID = useBearStore((state) => state.sessionID);
    const SSRs = useBearStore((state) => state.SSRs);

    const addSSRs = useBearStore((state) => state.addSSRs);
    const removeSSRs = useBearStore((state) => state.removeSSRs);

    // Navigation
    const navigate = useNavigate();

    // Active flight tab
    const [value, setValue] = useState<string | null>(
        flights.length > 0
            ? `flight-${flights[0].id}`
            : null
    );

    // Select first flight when flights are loaded
    useEffect(() => {
        if (flights.length > 0 && value === null) {
            setValue(`flight-${flights[0].id}`);
        }
    }, [flights, value]);

    // Fetch SSRs for all flights
    const results = useQueries({
        queries: flights.map((flight) => ({
            queryKey: [
                "flightSSR",
                flight.id,
                flight.fareType,
            ],
            queryFn: () =>
                fetchFlightSSR(
                    flight.id.toString(),
                    flight.fareType || "ECONOMY"
                ),
            enabled: !!flight.id,
        })),
    });

    // Mutation to save selected SSRs
    const {
        isPending,
        mutate,
    } = useMutation({
        mutationFn: () => {
            if (!sessionID) {
                throw new Error("Booking session ID is missing");
            }

            return setBookingDraftSSRs(sessionID, SSRs);
        },

        onSuccess: () => {
            console.log(
                "Successfully created Booking Draft SSRs"
            );

            navigate("/seatMap");
        },

        onError: (error) => {
            console.error(
                "Error while creating booking draft SSRs:",
                error
            );
        },
    });

    // Add SSR
    function handleOnAdd(addon: SSRDto) {
        addSSRs(addon);
    }

    // Remove SSR
    function handleOnRemove(addon: SSRDto) {
        removeSSRs(addon);
    }

    // Next button
    function handleAddonsNextButton() {
        if (!sessionID) {
            console.error("Booking session ID is missing");
            return;
        }

        mutate();
    }

    // Loading state
    if (
        results.some(
            (result) => result.isLoading || result.isFetching
        )
    ) {
        return (
            <div className="flex justify-center items-center h-full">
                <p className="text-gray-500">
                    Loading add-ons...
                </p>
            </div>
        );
    }

    // Error state
    if (results.some((result) => result.isError)) {
        return (
            <div className="flex flex-col justify-center items-center h-full">
                <p className="text-red-500 font-medium">
                    Failed to load add-ons.
                </p>

                <p className="text-sm text-gray-500 mt-1">
                    {results
                        .filter((result) => result.isError)
                        .map((result) =>
                            result.error instanceof Error
                                ? result.error.message
                                : "Something went wrong"
                        )
                        .join(", ")}
                </p>
            </div>
        );
    }

    return (
        <div className="w-full h-full flex flex-row items-center justify-between m-4">

            {/* Add-on Tabs */}
            <div className="flex-1 self-start">
                <Tabs
                    variant="unstyled"
                    orientation="horizontal"
                    classNames={classes}
                    value={value}
                    onChange={setValue}
                >
                    {/* Tab Headers */}
                    <Tabs.List
                        grow
                        className="relative"
                    >
                        {flights.map((flight) => {
                            const tabValue = `flight-${flight.id}`;

                            return (
                                <Tabs.Tab
                                    key={flight.id}
                                    value={tabValue}
                                    className="flex-1 text-center py-2 border-b-2 border-transparent hover:border-gray-400 focus:outline-none focus:border-gray-400"
                                >
                                    {flight.departureSector} -{" "}
                                    {flight.destinationSector}
                                </Tabs.Tab>
                            );
                        })}
                    </Tabs.List>

                    {/* Tab Panels */}
                    {flights.map((flight, index) => {
                        const result = results[index];
                        const tabValue = `flight-${flight.id}`;

                        return (
                            <Tabs.Panel
                                key={flight.id}
                                value={tabValue}
                                className="p-4"
                            >
                                {result?.isSuccess && result.data && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {result.data.map((addon) => (
                                            <AddonCard
                                                key={addon.id}
                                                addon={{
                                                    fareType: addon.fareType as Exclude<
                                                        Flight["fareType"],
                                                        null
                                                    >,
                                                    flightID: addon.flightID,
                                                    id: addon.id,
                                                    price: addon.price,
                                                    quantity: addon.quantity,
                                                    type: addon.type,
                                                }}
                                                onAdd={() =>
                                                    handleOnAdd(addon)
                                                }
                                                onRemove={() =>
                                                    handleOnRemove(addon)
                                                }
                                            />
                                        ))}
                                    </div>
                                )}
                            </Tabs.Panel>
                        );
                    })}
                </Tabs>
            </div>

            {/* Trip Summary */}
            <div>
                <TripSummary
                    flightIds={flights.map((flight) => flight.id)}
                />
            </div>

            {/* Next Button */}
            <div className="fixed bottom-0 left-0 right-0 border-t bg-white p-4">
                <div className="flex justify-end">
                    <Button
                        variant="gradient"
                        gradient={{
                            from: "blue",
                            to: "cyan",
                            deg: 90,
                        }}
                        onClick={handleAddonsNextButton}
                        loading={isPending}
                        disabled={isPending}
                    >
                        Next
                    </Button>
                </div>
            </div>
        </div>
    );
}
