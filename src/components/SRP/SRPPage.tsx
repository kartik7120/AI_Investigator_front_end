
import { BASE_URL } from "../../contants";
import { useBearStore } from "../../store/store";
import SRPPageBookingWidgetModal from "./SRPPageBookingWidgetModal";
import { useMutation, useQuery } from "@tanstack/react-query";
import SRPFareDropdown from "./SRPFareDropdown";
import {
  ConvertUTCToDateAndTime,
  FlightDuration,
} from "../../utils/ConvertUTCToDateAndTime";
import type { Fare } from "./SRPFareCard";
import { useEffect, useRef } from "react";
import { Modal, Button, Text, Stack } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useNavigate } from "react-router";
import { calculateLowestPrice } from "../../utils/calculateLowestPrice";
import type {
  BaggageAllowanceType,
  Flight,
} from "../../utils/useFulInterfaces";
import NavbarSecond from "../NavbarSecond";

// =========================
// TYPES
// =========================

export type BookingDraftFlightRequest = {
  flightId: number;
  fareType: FareType;
  passengerCount: number;
};

export const FareType = {
  ECONOMY: "ECONOMY",
  PREMIUM_ECONOMY: "PREMIUM_ECONOMY",
  BUSINESS: "BUSINESS",
} as const;

export type FareType = (typeof FareType)[keyof typeof FareType];

export interface Price {
  fareType: "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS";
  basePrice: number;
  currentPrice: number;
}

export interface BaggageAllowance {
  fareType: BaggageAllowanceType;
  cabinBaggageAllowance: number;
  checkInBaggageAllowance: number;
}

export interface GetFlightResponse {
  id: number;
  flightNumber: string;
  departureSector: string;
  destinationSector: string;
  departureTime: string;
  arrivalTime: string;
  currentPrice: Price[];
  baggageAllowance: BaggageAllowance[];
  basePrice: Price[];
}

// =========================
// FARE UTILITIES
// =========================

function getBaggageAndFees(
  baggage: BaggageAllowance[],
  baseFare: Price[],
  flight: Flight
): Fare[] {
  const fares: Fare[] = [];

  for (const price of baseFare) {
    const baggageAllowance = baggage.find((ba) =>
      ba.fareType.endsWith(price.fareType)
    );

    if (!baggageAllowance) {
      continue;
    }

    fares.push({
      name: price.fareType,
      price: price.currentPrice,
      baggage: `${baggageAllowance.checkInBaggageAllowance} kg`,
      changeFee: "Upto ₹7000",
      cancellationFee: "₹5000",
      miles: "0",
      lowestPrice: false,
      FareType: price.fareType,
      cabinBaggageAllowance: `${baggageAllowance.cabinBaggageAllowance} kg`,
      flight,
    });
  }

  return fares;
}

// =========================
// API FUNCTIONS
// =========================

async function createBookingDraft(): Promise<string> {
  const resp = await fetch(`${BASE_URL}/generateSessionID`, {
    method: "POST",
  });

  if (!resp.ok) {
    throw new Error(
      `Failed to create booking session. Status: ${resp.status}`
    );
  }

  return await resp.text();
}

async function createBookingFlightDraft(
  sessionID: string,
  bookingDraftFlightRequest: BookingDraftFlightRequest
) {
  const resp = await fetch(
    `${BASE_URL}/bookingDraft/${sessionID}/flights`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify([bookingDraftFlightRequest]),
    }
  );

  if (!resp.ok) {
    throw new Error(
      `Failed to create booking flight draft. Status: ${resp.status}`
    );
  }

  // return await resp.json();
}

async function getSearchFlights(
  destination_sector: string | null,
  departure_sector: string | null,
  departure_date: string | null,
  return_date: string | null,
  promo_code: string | null
): Promise<GetFlightResponse[]> {
  const resp = await fetch(`${BASE_URL}/getFlights`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      destination_sector,
      departure_sector,
      return_date,
      promo_code,
      departure_date,
    }),
  });

  if (!resp.ok) {
    throw new Error(
      `Failed to fetch flights. Status: ${resp.status}`
    );
  }

  return await resp.json();
}

// =========================
// SRP PAGE
// =========================

export default function SRPPage() {
  const navigate = useNavigate();

  // =========================
  // ZUSTAND STORE
  // =========================

  const setSessionID = useBearStore(
    (store) => store.setSessionID
  );

  const sessionID = useBearStore(
    (store) => store.sessionID
  );

  const flights = useBearStore(
    (store) => store.flights
  );

  const numberOfPassengers = useBearStore(
    (store) => store.numberOfPassengers
  );

  const DepartureSector = useBearStore(
    (store) => store.departure_sector
  );

  const DestinatonSector = useBearStore(
    (store) => store.destination_sector
  );

  const PromoCode = useBearStore(
    (store) => store.promo_code
  );

  const DepartureDate = useBearStore(
    (store) => store.departure_date
  );

  const DestinationDate = useBearStore(
    (store) => store.return_date
  );

  // =========================
  // MODAL
  // =========================

  const [opened, { open, close }] = useDisclosure(false);

  // =========================
  // SESSION CREATION
  // =========================

  const sessionCreationStarted = useRef(false);

  const {
    error: errorCreatingSession,
    isError: isErrorCreatingSession,
    isPending: isCreatingSession,
    mutate: createSessionMutate,
  } = useMutation<string, Error>({
    mutationFn: createBookingDraft,

    onError(error) {
      console.error(
        "Error while creating booking session:",
        error
      );
    },

    onSuccess(data) {
      setSessionID(data);

      console.log(
        "Session created successfully:",
        data
      );
    },
  });

  // Prevent duplicate effect execution in React Strict Mode.
  useEffect(() => {
    if (!sessionCreationStarted.current) {
      sessionCreationStarted.current = true;
      createSessionMutate();
    }
  }, [createSessionMutate]);

  // =========================
  // SEARCH VALIDATION
  // =========================

  const hasValidSearch =
    DepartureDate !== "" &&
    DestinatonSector !== "" &&
    DepartureSector !== "";

  // =========================
  // FLIGHT SEARCH
  // =========================

  const {
    data: searchFlightData,
    isPending,
    isError,
    isSuccess,
    error,
    refetch,
    isFetching,
  } = useQuery<GetFlightResponse[], Error>({
    queryKey: [
      "getFlights",
      DestinatonSector,
      DepartureSector,
      DepartureDate,
      DestinationDate,
      PromoCode,
    ],

    queryFn: () =>
      getSearchFlights(
        DestinatonSector,
        DepartureSector,
        DepartureDate,
        DestinationDate,
        PromoCode
      ),

    enabled: hasValidSearch,
  });

  // =========================
  // BOOKING FLIGHT DRAFT
  // =========================

  const {
    error: errorCreatingBookingFlightDraft,
    isError: isErrorCreationgBookingFlightDraft,
    isPending: isCreatingBookingFlightDraft,
    mutate: creatingFlightDraftMutate,
  } = useMutation({
    mutationFn: ({
      sessionID,
      request,
    }: {
      sessionID: string;
      request: BookingDraftFlightRequest;
    }) =>
      createBookingFlightDraft(sessionID, request),

    onError(error) {
      console.error(
        "Error while creating booking flight draft:",
        error
      );
    },

    onSuccess(data) {
      console.log(
        "Booking flight draft created successfully:",
        data
      );
    },
  });

  // =========================
  // ERROR HANDLING
  // =========================

  useEffect(() => {
    if (
      !hasValidSearch ||
      isErrorCreatingSession ||
      isErrorCreationgBookingFlightDraft
    ) {
      if (isErrorCreatingSession) {
        console.error(
          "Error creating booking session:",
          errorCreatingSession
        );
      }
      if (isErrorCreationgBookingFlightDraft) {
        console.error(
          "Error creating booking flight draft:",
          errorCreatingBookingFlightDraft
        );
      }
      open();
    }
  }, [
    hasValidSearch,
    isErrorCreatingSession,
    isErrorCreationgBookingFlightDraft,
    open,
  ]);

  const modalTitle = !hasValidSearch
    ? "No Search Data Found"
    : "Something Went Wrong";

  const modalMessage = !hasValidSearch
    ? "We couldn't find any flight search information. Please return to the home page and search again."
    : isErrorCreatingSession
      ? errorCreatingSession?.message
      : errorCreatingBookingFlightDraft?.message;

  // =========================
  // NEXT BUTTON
  // =========================

  const handleSRPNextButton = () => {
    if (!sessionID) {
      console.error("Booking session ID is missing.");
      open();
      return;
    }

    if (flights.length === 0) {
      console.error("No flight selected.");
      return;
    }

    const selectedFlight = flights[0];

    if (!selectedFlight.fareType) {
      console.error("Selected flight fare type is missing.");
      return;
    }

    creatingFlightDraftMutate(
      {
        sessionID,
        request: {
          flightId: selectedFlight.id,
          fareType: selectedFlight.fareType as FareType,
          passengerCount: numberOfPassengers,
        },
      },
      {
        onSuccess: () => {
          navigate("/passengerEditPage");
        },
      }
    );
  };

  // =========================
  // RENDER
  // =========================

  return (
    <div className="flex flex-col items-center gap-y-3.5 m-4">

      <NavbarSecond />

      {/* =========================
          ERROR MODAL
      ========================== */}

      <Modal
        opened={opened}
        onClose={close}
        title={modalTitle}
        centered
        closeOnClickOutside={false}
      >
        <Stack align="center">
          <Text ta="center" c="dimmed">
            {modalMessage}
          </Text>

          <Button
            fullWidth
            onClick={() => {
              close();
              navigate("/");
            }}
          >
            Go to Home
          </Button>
        </Stack>
      </Modal>

      {/* =========================
          SEARCH WIDGET
      ========================== */}

      <div>
        <SRPPageBookingWidgetModal
          departure_date={DepartureDate}
          departure_sector={DepartureSector}
          destination_sector={DestinatonSector}
          destination_date={DestinationDate}
          return_date={DestinationDate}
        />
      </div>

      {/* =========================
          FLIGHT RESULTS
      ========================== */}

      <div className="flex flex-col items-center gap-4">

        {/* LOADING STATE */}

        {isPending && isFetching && (
          <div className="flex flex-col items-center gap-2 py-10">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />

            <p className="text-gray-600">
              Searching for flights...
            </p>
          </div>
        )}

        {/* ERROR STATE */}

        {isError && (
          <div className="flex flex-col items-center gap-3 py-10">
            <p className="text-red-600">
              Unable to load flights.
            </p>

            <p className="text-sm text-gray-500">
              {error.message}
            </p>

            <button
              onClick={() => refetch()}
              className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* SUCCESS - NO FLIGHTS */}

        {isSuccess && searchFlightData.length === 0 && (
          <div className="py-10 text-center">
            <h2 className="text-lg font-semibold">
              No flights found
            </h2>

            <p className="text-sm text-gray-500">
              Try changing your departure date or destination.
            </p>
          </div>
        )}

        {/* SUCCESS - FLIGHTS */}

        {isSuccess && searchFlightData.length > 0 && (
          <>
            {isFetching && (
              <p className="text-sm text-gray-500">
                Updating flight results...
              </p>
            )}

            {searchFlightData.map((val) => {
              const departure = new Date(val.departureTime);
              const arrival = new Date(val.arrivalTime);

              const departureDateTime =
                ConvertUTCToDateAndTime(val.departureTime);

              const flight: Flight = {
                arrivalTime: val.arrivalTime,
                id: val.id,
                flightNumber: val.flightNumber,
                departureSector: val.departureSector,
                destinationSector: val.destinationSector,
                departureTime: val.departureTime,
                basePrice: val.basePrice,
                currentPrice: val.currentPrice,
                baggageAllowance: val.baggageAllowance,
                fareType: null,
                status: null,
                seatMap: [],
              };

              return (
                <SRPFareDropdown
                  key={val.id}
                  FlightNumbers={val.flightNumber}
                  arrival_time={
                    ConvertUTCToDateAndTime(val.arrivalTime).time
                  }
                  departure_sector={val.departureSector}
                  destination_sector={val.destinationSector}
                  departure_time={departureDateTime.time}
                  departure_date={departureDateTime.date}
                  duration={FlightDuration(
                    departure,
                    arrival
                  )}
                  fares={getBaggageAndFees(
                    val.baggageAllowance,
                    val.basePrice,
                    flight
                  )}
                  departure_city=""
                  destination_city=""
                  lowest_price={calculateLowestPrice(
                    val.basePrice
                  )}
                />
              );
            })}
          </>
        )}
      </div>

      {/* =========================
          BOTTOM NAVIGATION
      ========================== */}

      <div className="fixed bottom-0 left-0 right-0 border-t bg-white p-4">
        <div className="flex justify-end">
          <Button
            variant="gradient"
            gradient={{
              from: "blue",
              to: "cyan",
              deg: 90,
            }}
            onClick={handleSRPNextButton}
            disabled={
              flights.length === 0 ||
              !sessionID ||
              isCreatingSession ||
              isCreatingBookingFlightDraft
            }
          >
            Next
          </Button>
        </div>
      </div>

    </div>
  );
}
