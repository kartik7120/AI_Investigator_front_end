
import { useMutation, useQuery } from '@tanstack/react-query';
import { useBearStore } from '../../store/store';
import SeatComp, { type Seat } from './Seat';
import { Alert, Button, Loader, Text } from '@mantine/core';
import { CircleAlert } from 'lucide-react';
import { BASE_URL } from '../../contants';
import React from 'react';
import { useNavigate } from 'react-router';

/**
 * TODO:
 * 1. Add a navbar to navigate to the home page.
 * 2. Restrict seats according to the selected fare type.
 * 3. Improve available seat styling (green/teal).
 */

type FareType = 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS';

export interface BookingDraftSeatDto {
    seatId: number;
    seatNumber: string;
    price: number;
    draftFlightId: number;
}

export interface ProductDTO {
    productID: string;
    quantity: number;
    productType: 'FLIGHT' | 'SEAT' | 'SSR';
    fareType: FareType;
}

export interface CustomerDTO {
    name: string;
    email: string;
    phoneNumber: string;
}

export interface PaymentCheckoutRequestDTO {
    productCart: ProductDTO[];
    customer: CustomerDTO;
}

export interface CheckoutSessionResponseDTO {
    sessionId: string;
    checkoutUrl: string;
    clientSecret: string;
    paymentId: string;
    publishableKey: string;
}

// ---------------- API FUNCTIONS ----------------

async function getSeatMap(flightID: number): Promise<Seat[]> {
    const resp = await fetch(`${BASE_URL}/getSeatMap/${flightID}`);

    if (!resp.ok) {
        throw new Error('Unable to fetch seat map.');
    }

    return resp.json();
}

async function setBookingDraftSeat(
    sessionID: string,
    seats: Seat[],
    draftFlightId: number
): Promise<void> {
    const requestBody: BookingDraftSeatDto[] = seats.map((seat) => ({
        seatId: seat.id,
        seatNumber: seat.seatNumber,
        price: seat.price,
        draftFlightId,
    }));

    const resp = await fetch(
        `${BASE_URL}/bookingDraft/${sessionID}/seats`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
        }
    );

    if (!resp.ok) {
        const message = await resp.text();

        throw new Error(
            message || 'Unable to save booking draft seats.'
        );
    }
}

async function getCheckOutSession(
    idempotentKey: string,
    paymentDTO: PaymentCheckoutRequestDTO
): Promise<string> {
    const resp = await fetch(
        'http://localhost:8081/api/v1/payments/checkoutSessionRequest',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Idempotency-Key': idempotentKey,
            },
            body: JSON.stringify(paymentDTO),
        }
    );

    if (!resp.ok) {
        const message = await resp.text();

        throw new Error(
            message || 'Unable to create checkout session.'
        );
    }

    const data: string = await resp.text();

    if (!data) {
        throw new Error('Checkout URL was not returned by the server.');
    }

    return data;
}

// ---------------- COMPONENT ----------------

export default function SeatMap() {

    // ---------------- ZUSTAND STORE ----------------

    const flights = useBearStore((store) => store.flights);

    const seats = useBearStore((store) => store.seats);
    const onAddSeat = useBearStore((store) => store.addSeat);
    const onRemoveSeat = useBearStore((store) => store.removeSeat);

    const sessionID = useBearStore((store) => store.sessionID);
    const idempotentKey = useBearStore((store) => store.idempotentKey);

    const navigate = useNavigate();

    const passengerCount = useBearStore(
        (store) => store.numberOfPassengers
    );

    const ssrs = useBearStore((store) => store.SSRs);

    const email = useBearStore(
        (store) => store.ContactDetails.email
    );

    const phoneNumber = useBearStore(
        (store) => store.ContactDetails.mobileNumber
    );

    const passengerName = useBearStore(
        (store) => store.ContactDetails.contactPerson
    );

    const flight = flights[0];
    const flightId = flight?.id;

    // ---------------- REACT QUERY: SEAT MAP ----------------

    const {
        data,
        error,
        isError,
        isLoading,
    } = useQuery<Seat[]>({
        queryKey: ['getSeatMap', flightId],

        queryFn: () => {
            if (flightId == null) {
                throw new Error('No flight selected.');
            }

            return getSeatMap(flightId);
        },

        enabled: flightId != null,
    });

    // ---------------- REACT QUERY: BOOKING DRAFT SEAT ----------------

    const {
        mutate: createBookingDraftSeat,
        isPending: isBookingDraftSeatPending,
        isError: isErrorBookingDraftSeat,
        error: errorBookingDraftSeat,
    } = useMutation({
        mutationKey: ['createBookingDraftSeat', sessionID],

        mutationFn: () => {
            if (flightId == null) {
                throw new Error('No flight selected.');
            }

            return setBookingDraftSeat(
                sessionID,
                seats,
                flightId
            );
        },
    });

    // ---------------- REACT QUERY: CHECKOUT SESSION ----------------

    const {
        isError: isCheckoutSessionError,
        error: checkoutSessionError,
        isPending: isCheckoutSessionLoading,
        mutate: createCheckoutSession,
    } = useMutation({
        mutationKey: ['getCheckoutSession', idempotentKey],

        mutationFn: (paymentDTO: PaymentCheckoutRequestDTO) =>
            getCheckOutSession(idempotentKey, paymentDTO),

        onSuccess: (data) => {
            // Navigate to DodoPayments hosted checkout.
            // Do not fetch the checkout URL; it requires browser navigation.
            // window.location.assign(new URL(data, window.location.origin).toString());

            console.log(data);

            // navigate(new URL(data, window.location.origin).toString(), { replace: true });
            window.location.replace(new URL(data, window.location.origin).toString());
        },
    });

    // ---------------- SEAT SELECTION ----------------

    const handleSeatSelection = (seat: Seat) => {

        const isSelected = seats.some(
            (selectedSeat) => selectedSeat.id === seat.id
        );

        // Always allow deselection.
        if (isSelected) {
            onRemoveSeat(seat);
            return;
        }

        // Prevent selecting more seats than passengers.
        if (seats.length >= passengerCount) {
            return;
        }

        onAddSeat(seat);
    };

    // ---------------- PAYMENT REQUEST BUILDER ----------------

    const buildPaymentRequest = (): PaymentCheckoutRequestDTO => {

        if (!flight) {
            throw new Error('No flight selected.');
        }

        const fareType = flight.fareType as FareType;

        const productCart: ProductDTO[] = [
            {
                productID: flight.id.toString(),
                quantity: 1,
                productType: 'FLIGHT',
                fareType,
            },

            ...seats.map((seat) => ({
                productID: seat.id.toString(),
                quantity: 1,
                productType: 'SEAT' as const,
                fareType: 'ECONOMY' as const,
            })),

            ...ssrs.map((ssr) => ({
                productID: ssr.id.toString(),
                quantity: 1,
                productType: 'SSR' as const,
                fareType: 'ECONOMY' as const,
            })),
        ];

        return {
            productCart,

            customer: {
                email,
                name: passengerName,
                phoneNumber,
            },
        };
    };

    // ---------------- CHECKOUT HANDLER ----------------

    const handleSeatMap = () => {

        if (flightId == null) {
            console.error('No flight selected.');
            return;
        }

        if (!sessionID) {
            console.error('Missing booking session ID.');
            return;
        }

        if (!idempotentKey) {
            console.error('Missing payment idempotency key.');
            return;
        }

        if (!email || !passengerName || !phoneNumber) {
            console.error('Customer details are incomplete.');
            return;
        }

        let paymentDTO: PaymentCheckoutRequestDTO;

        try {
            paymentDTO = buildPaymentRequest();
        } catch (error) {
            console.error('Unable to build payment request:', error);
            return;
        }

        console.log('Creating booking draft and checkout session.');

        // Save selected seats before initiating payment.
        createBookingDraftSeat(undefined, {
            onSuccess: () => {
                console.log('Booking draft seats saved successfully.');

                createCheckoutSession(paymentDTO);
            },

            onError: (error) => {
                console.error(
                    'Unable to save booking draft seats:',
                    error
                );
            },
        });
    };

    // ---------------- CONDITIONAL RENDERING ----------------

    // No flight selected

    if (flightId == null) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <Text c="dimmed">
                    Please select a flight first.
                </Text>
            </div>
        );
    }

    // Loading

    if (isLoading) {
        return (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                <Loader size="md" />

                <Text size="sm" c="dimmed">
                    Loading seat map...
                </Text>
            </div>
        );
    }

    // Error

    if (isError) {
        return (
            <div className="mx-auto max-w-xl p-4">
                <Alert
                    variant="light"
                    color="red"
                    title="Unable to load seat map"
                    icon={<CircleAlert size={18} />}
                >
                    {error instanceof Error
                        ? error.message
                        : 'Something went wrong while loading the seat map.'}
                </Alert>
            </div>
        );
    }

    // No seats returned

    if (!data || data.length === 0) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <Text c="dimmed">
                    No seats are available for this flight.
                </Text>
            </div>
        );
    }

    // ---------------- MAIN UI ----------------

    return (
        <div className="flex flex-col items-center gap-6">

            {/* Header */}

            <div className="text-center">
                <Text fw={600} size="lg">
                    Select your seat
                </Text>

                <Text size="sm" c="dimmed">
                    Choose a seat for your flight
                </Text>
            </div>

            {/* Legend */}

            <div className="flex items-center gap-6 text-sm">

                <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded bg-teal-50 border border-teal-200" />
                    <span>Available</span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded bg-blue-500" />
                    <span>Selected</span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded bg-gray-300" />
                    <span>Occupied</span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded bg-red-100" />
                    <span>Blocked</span>
                </div>

            </div>

            {/* Selected Seats */}

            <div className="w-full max-w-xl rounded-lg border p-4">

                <div className="flex items-center justify-between">

                    <Text fw={600}>
                        Selected seats
                    </Text>

                    <Text size="sm" c="dimmed">
                        {seats.length} / {passengerCount} selected
                    </Text>

                </div>

                {/* Seat Map */}

                <div className="mt-3 flex flex-col gap-2">

                    {Array.from(
                        {
                            length: Math.max(
                                ...data.map((seat) => seat.seatRow),
                                0
                            ),
                        },
                        (_, rowIndex) => {

                            const row = rowIndex + 1;

                            const rowSeats = data
                                .filter((seat) => seat.seatRow === row)
                                .sort(
                                    (a, b) =>
                                        a.seatColumn - b.seatColumn
                                );

                            return (
                                <div
                                    key={row}
                                    className="flex items-center justify-center"
                                >

                                    {/* Row Number */}

                                    <div className="w-8 text-center text-sm text-gray-500">
                                        {row}
                                    </div>

                                    {/* Seats */}

                                    {rowSeats.map((seat) => (

                                        <React.Fragment key={seat.id}>

                                            {/* Aisle */}

                                            {seat.seatColumn === 4 && (
                                                <div className="w-8" />
                                            )}

                                            <div className="mx-1">

                                                <SeatComp
                                                    seat={seat}
                                                    selected={seats.some(
                                                        (selectedSeat) =>
                                                            selectedSeat.id === seat.id
                                                    )}
                                                    onSelect={handleSeatSelection}
                                                />

                                            </div>

                                        </React.Fragment>

                                    ))}

                                </div>
                            );
                        }
                    )}

                </div>

            </div>

            {/* Bottom Checkout Section */}

            <div className="fixed bottom-0 left-0 right-0 border-t bg-white p-4">

                <div className="flex flex-col items-end gap-3">

                    {/* Error Messages */}

                    {(isErrorBookingDraftSeat || isCheckoutSessionError) && (

                        <Alert
                            className="w-full"
                            variant="light"
                            color="red"
                            title="Unable to continue"
                            icon={<CircleAlert size={18} />}
                        >

                            {isErrorBookingDraftSeat
                                ? errorBookingDraftSeat instanceof Error
                                    ? errorBookingDraftSeat.message
                                    : 'Unable to save your seat selection.'

                                : checkoutSessionError instanceof Error
                                    ? checkoutSessionError.message
                                    : 'Unable to create a checkout session.'}

                        </Alert>

                    )}

                    {/* Next Button */}

                    <Button
                        variant="gradient"
                        gradient={{
                            from: 'blue',
                            to: 'cyan',
                            deg: 90,
                        }}
                        onClick={handleSeatMap}
                        loading={
                            isBookingDraftSeatPending ||
                            isCheckoutSessionLoading
                        }
                        disabled={
                            isBookingDraftSeatPending ||
                            isCheckoutSessionLoading
                        }
                    >
                        Next
                    </Button>

                </div>

            </div>

        </div>
    );
}
