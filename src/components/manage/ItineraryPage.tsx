import React from 'react'
import Itinerary from './itinerary'
import { useBearStore } from '../../store/store';
import { useQuery } from '@tanstack/react-query';

async function getPNRDetails(pnr: string) {

}

export default function ItineraryPage() {

    const bookingReference = useBearStore((state) => state.bookingReference);

    const {
        data: pnrDetails, isLoading, error
    } = useQuery({
        queryKey: ['pnrDetails', bookingReference],
        queryFn: () => getPNRDetails(bookingReference),
    })

    return (
        <div>
            <Itinerary />
        </div>
    )
}
