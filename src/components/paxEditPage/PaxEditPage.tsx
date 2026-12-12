
import { useEffect } from 'react';
import { useBearStore } from '../../store/store';
import PaxDetailsForm from './PaxDetailsForm';
import TripSummary from '../Add-ons/TripSummary';
import { useQuery } from '@tanstack/react-query';
import ErrorModal from '../ErrorModal';
import { BASE_URL } from '../../contants';

async function getIdempotentKey() {
    const resp = await fetch(
        `http://localhost:8081/api/v1/payments/generateIdempotentKey`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
        }
    );

    if (!resp.ok) {
        throw new Error(
            `Failed to fetch idempotent key: ${resp.status} ${resp.statusText}`
        );
    }

    return resp.json();
}

export default function PaxEditPage() {

    const numberOfPassengers = useBearStore(
        (store) => store.numberOfPassengers
    );

    const setIdempotentKey = useBearStore(
        (store) => store.setIdempotentKey
    );

    const flights = useBearStore(
        (store) => store.flights
    );

    const {
        data,
        isError,
        error,
        isSuccess,
        isPending
    } = useQuery({
        queryKey: ["idempotentKey"],
        queryFn: getIdempotentKey,
        retry: 2,
    });

    useEffect(() => {
        if (isSuccess && data?.idempotentKey) {
            setIdempotentKey(data.idempotentKey);
        }
    }, [isSuccess, data, setIdempotentKey]);

    useEffect(() => {
        console.log(flights);
    }, [flights]);

    if (isPending) {
        return <div>Generating secure payment key...</div>;
    }

    if (isError) {
        console.error("Error fetching idempotent key:", error);
        return <ErrorModal />;
    }

    return (
        <div className='flex flex-row justify-between items-center gap-x-5'>
            <div className='flex-1'>
                <PaxDetailsForm
                    passengerCount={numberOfPassengers}
                />
            </div>

            <div className='m-4'>
                <TripSummary
                    flightIds={flights.map((flight) => flight.id)}
                />
            </div>
        </div>
    );
}
