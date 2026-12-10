
import { useQuery } from "@tanstack/react-query";
import { useBearStore } from "../../store/store";

type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED";

const pollingPayment = async (
    idempotentKey: string
): Promise<PaymentStatus> => {

    const resp = await fetch(
        "https://localhost:8081/getPaymentStatus",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                idempotentKey: idempotentKey,
            }),
        }
    );

    if (!resp.ok) {
        throw new Error(`HTTP Error: ${resp.status}`);
    }

    return await resp.json();
};

export default function Polling() {

    const idempotentKey = useBearStore(
        (state) => state.idempotentKey
    );

    const {
        data,
        error,
        isLoading,
        isError,
    } = useQuery({
        queryKey: ["paymentStatus", idempotentKey],

        queryFn: () => pollingPayment(idempotentKey),

        enabled: !!idempotentKey,

        refetchInterval: (query) => {
            const status = query.state.data;

            // Stop polling once payment reaches a terminal state
            if (status === "SUCCESS" || status === "FAILED") {
                return false;
            }

            return 2000; // Poll every 2 seconds
        },

        retry: 2,
    });

    if (!idempotentKey) {
        return <h1>Missing Payment Reference</h1>;
    }

    if (isLoading) {
        return <h1>Checking Payment Status...</h1>;
    }

    if (isError) {
        return <h1>Error: {error.message}</h1>;
    }

    if (data === "PENDING") {
        return <h1>Payment Pending... Please wait.</h1>;
    }

    if (data === "FAILED") {
        return <h1>Payment Failed!</h1>;
    }

    if (data === "SUCCESS") {
        return <h1>Payment Successful!</h1>;
    }

    return <h1>Unknown Payment Status</h1>;
}
