import { useEffect } from 'react';
import { useBearStore } from '../../store/store';
import PaxDetailsForm from './PaxDetailsForm';
import TripSummary from '../Add-ons/TripSummary';
import { useQuery } from '@tanstack/react-query';
import ErrorModal from '../ErrorModal';

async function getIdempotentKey() {

    try {

        const resp = await fetch(
            "https://localhost:8081/getIdempotentKey",
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
            }
        );

        return resp.json();

    } catch (error) {

        throw new Error(`Failed to fetch idempotent key: ${error}`);
    }
}

export default function PaxEditPage() {

    const numberOfPassengers = useBearStore((store) => store.numberOfPassengers);

    const setIdempotentKey = useBearStore((store) => store.setIdempotentKey);

    const { data, isError, error, isSuccess } = useQuery({
        queryKey: ["idempotentKey"],
        queryFn: getIdempotentKey,
    })

    if (isSuccess) {
        setIdempotentKey(data.idempotentKey);
    }

    if (isError) {
        console.error("Error fetching idempotent key:", error);
        return <ErrorModal />;
    }

    const flights = useBearStore((store) => store.flights)

    useEffect(() => {
        console.log(flights)
    }, [flights])

    return (
        <div className='flex flex-row justify-between items-center gap-x-5'>
            <div className='flex-1'>
                <PaxDetailsForm passengerCount={numberOfPassengers} />
            </div>
            <div className='m-4'>
                <TripSummary flightIds={
                    flights.map((flight) => flight.id)
                } />
            </div>
        </div>
    )
}
