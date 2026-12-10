
import { create } from "zustand";
import type { ContactDetails, Passenger } from "../components/paxEditPage/PaxDetailsForm";
import type { Flight } from "../utils/useFulInterfaces";
import type { SSRDto } from "../components/Add-ons/AddOnPageTabs";
import type { Seat } from "../components/seatMap/Seat";

export interface BearState {
  isUserLoggedIn: boolean;
  email: string;
  sessionID: string;

  destination_sector: string;
  departure_sector: string;
  return_date: string;
  promo_code: string;
  departure_date: string;
  passengers: Passenger[];
  ContactDetails: ContactDetails;
  numberOfPassengers: number;
  flights: Flight[];
  SSRs: SSRDto[];
  seats: Seat[];
  idempotentKey: string;
  bookingReference: string;

  setIsUserLoggedIn: (isLoggedIn: boolean) => void;
  setEmail: (email: string) => void;
  setDestinationSector: (destinationSector: string) => void;
  setDepartureSector: (departureSector: string) => void;
  setReturnDate: (returnDate: string) => void;
  setPromoCode: (promoCode: string) => void;
  setDepartureDate: (departure_date: string) => void;
  setPassengers: (passengers: Passenger[]) => void;
  setContactDetails: (contactDetails: ContactDetails) => void;
  setNumberOfPassengers: (numberOfPassengers: number) => void;
  setFlights: (flights: Flight[]) => void;
  addSSRs: (addon: SSRDto) => void;
  removeSSRs: (addon: SSRDto) => void;
  addSeat: (seat: Seat) => void;
  removeSeat: (seat: Seat) => void;
  setSessionID: (sessionID: string) => void;
  setBookingReference: (bookingReference: string) => void;
  setIdempotentKey: (idempotentKey: string) => void;

  resetStore: () => void;
}

// Initial state
const initialState = {
  isUserLoggedIn: false,
  email: "",
  idempotentKey: "",
  numberOfPassengers: 1,
  destination_sector: "",
  departure_sector: "",
  return_date: "",
  promo_code: "NOPROMO",
  departure_date: "",
  passengers: [],
  ContactDetails: {
    contactPerson: "",
    mobileNumber: "",
    email: "",
  },
  flights: [],
  SSRs: [],
  seats: [],
  sessionID: "",
  bookingReference: "",
};

export const useBearStore = create<BearState>((set, get) => ({
  ...initialState,

  resetStore: () => set({ ...initialState }),

  setBookingReference: (bookingReference) => set({ bookingReference }),

  setSessionID: (sessionID) => set({ sessionID }),

  addSeat: (seat) => set((state) => ({
    seats: [...state.seats, seat]
  })),

  removeSeat: (seat) => set((state) => ({
    seats: state.seats.filter((st) => st.id !== seat.id)
  })),

  setFlights: (flights) => set({ flights }),

  setIsUserLoggedIn: (isLoggedIn) => set({ isUserLoggedIn: isLoggedIn }),

  setPassengers: (passengers) => set({ passengers }),

  setEmail: (email) => set({ email }),

  setDestinationSector: (destinationSector) =>
    set({ destination_sector: destinationSector }),

  setDepartureSector: (departureSector) =>
    set({ departure_sector: departureSector }),

  setReturnDate: (returnDate) => set({ return_date: returnDate }),

  setPromoCode: (promoCode) => set({ promo_code: promoCode }),

  setDepartureDate: (departure_date) => set({ departure_date }),

  setContactDetails: (contactDetails) => set({ ContactDetails: contactDetails }),

  setNumberOfPassengers: (numberOfPassengers) => set({ numberOfPassengers }),

  setIdempotentKey: (idempotentKey) => set({ idempotentKey }),

  addSSRs: (addon) => set((state) => ({
    SSRs: [...state.SSRs, addon]
  })),

  removeSSRs: (addon) => set((state) => ({
    SSRs: state.SSRs.filter((ssr) => ssr.id !== addon.id)
  })),
}));
