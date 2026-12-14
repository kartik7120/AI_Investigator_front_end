
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useBearStore } from "../../store/store";
import { useNavigate } from "react-router";
import {
    Alert,
    Button,
    Card,
    Container,
    Loader,
    Progress,
    Stack,
    Text,
    ThemeIcon,
    Title,
} from "@mantine/core";
import {
    AlertCircle,
    Check,
    Clock,
    CreditCard,
    RefreshCw,
    ShieldCheck,
    X,
} from "lucide-react";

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
                idempotentKey,
            }),
        }
    );

    if (!resp.ok) {
        throw new Error(`HTTP Error: ${resp.status}`);
    }

    const result = await resp.json();

    const status =
        typeof result === "string" ? result : result.status;

    if (!["PENDING", "SUCCESS", "FAILED"].includes(status)) {
        throw new Error("Unknown payment status received.");
    }

    return status as PaymentStatus;
};

export default function Polling() {
    const navigate = useNavigate();

    const idempotentKey = useBearStore(
        (state) => state.idempotentKey
    );

    const {
        data,
        error,
        isLoading,
        isError,
        refetch,
        isFetching,
    } = useQuery({
        queryKey: ["paymentStatus", idempotentKey],

        queryFn: () => pollingPayment(idempotentKey),

        enabled: !!idempotentKey,

        refetchInterval: (query) => {
            const status = query.state.data;

            if (status === "SUCCESS" || status === "FAILED") {
                return false;
            }

            return 2000;
        },

        retry: 2,
        refetchIntervalInBackground: false,
    });

    // Navigate only after successful payment.
    useEffect(() => {
        if (data === "SUCCESS") {
            const timeout = setTimeout(() => {
                navigate("/polling", { replace: true });
            }, 2000);

            return () => clearTimeout(timeout);
        }

    }, [data, navigate]);

    const handleRetry = () => {
        refetch();
    };

    const handleHome = () => {
        navigate("/");
    };

    const renderIcon = (
        icon: React.ReactNode,
        color: string
    ) => (
        <ThemeIcon
            size={80}
            radius="xl"
            variant="light"
            color={color}
        >
            {icon}
        </ThemeIcon>
    );

    const renderLayout = (
        icon: React.ReactNode,
        color: string,
        title: string,
        description: string,
        content: React.ReactNode
    ) => (
        <Container size="xs" py={80}>
            <Card
                shadow="md"
                radius="lg"
                padding="xl"
                withBorder
            >
                <Stack align="center" gap="lg">
                    <ThemeIcon
                        size={48}
                        radius="md"
                        variant="light"
                        color="blue"
                    >
                        <CreditCard size={26} />
                    </ThemeIcon>

                    <Text fw={700} size="lg">
                        Secure Payment
                    </Text>

                    {renderIcon(icon, color)}

                    <Title order={2} ta="center">
                        {title}
                    </Title>

                    <Text c="dimmed" ta="center" size="sm">
                        {description}
                    </Text>

                    {content}
                </Stack>
            </Card>
        </Container>
    );

    if (!idempotentKey) {
        return renderLayout(
            <AlertCircle size={36} />,
            "red",
            "Payment Reference Missing",
            "We couldn't find your payment reference. Please return to the home page and try again.",
            <Button fullWidth onClick={handleHome}>
                Return Home
            </Button>
        );
    }

    if (isLoading) {
        return renderLayout(
            <Loader size="xl" type="bars" />,
            "blue",
            "Verifying Your Payment",
            "Please wait while we confirm your transaction with the payment gateway.",
            <Stack w="100%" gap="xs">
                <Progress value={65} animated radius="xl" />
                <Text size="xs" c="dimmed" ta="center">
                    This may take a few moments.
                </Text>
                <Text size="xs" c="dimmed" ta="center">
                    <ShieldCheck
                        size={14}
                        style={{ verticalAlign: "middle" }}
                    />{" "}
                    Please don't refresh or close this page.
                </Text>
            </Stack>
        );
    }

    if (isError) {
        return renderLayout(
            <AlertCircle size={36} />,
            "orange",
            "Unable to Verify Payment",
            "We encountered a problem while checking your payment. Your transaction may still have been processed.",
            <Stack w="100%" gap="md">
                <Alert
                    color="orange"
                    title="Verification Error"
                    icon={<AlertCircle size={18} />}
                >
                    {error instanceof Error
                        ? error.message
                        : "An unexpected error occurred."}
                </Alert>

                <Button
                    fullWidth
                    leftSection={<RefreshCw size={18} />}
                    loading={isFetching}
                    onClick={handleRetry}
                >
                    Retry Verification
                </Button>

                <Text size="xs" c="dimmed" ta="center">
                    Please don't initiate another payment until
                    your current transaction is verified.
                </Text>
            </Stack>
        );
    }

    if (data === "PENDING") {
        return renderLayout(
            <Clock size={36} />,
            "blue",
            "Payment Processing",
            "Your payment is being processed. Please wait while we receive confirmation.",
            <Stack w="100%" gap="md">
                <Card withBorder radius="md">
                    <Stack gap="xs">
                        <Text fw={600} size="sm">
                            Transaction Status
                        </Text>

                        <Text c="blue" size="sm">
                            Awaiting Confirmation
                        </Text>

                        <Progress
                            value={65}
                            animated
                            radius="xl"
                        />

                        <Text size="xs" c="dimmed">
                            Automatically checking payment status
                            every 2 seconds.
                        </Text>
                    </Stack>
                </Card>

                <Text size="xs" c="dimmed" ta="center">
                    <ShieldCheck
                        size={14}
                        style={{ verticalAlign: "middle" }}
                    />{" "}
                    Please don't close this page.
                </Text>
            </Stack>
        );
    }

    if (data === "FAILED") {
        return renderLayout(
            <X size={36} />,
            "red",
            "Payment Failed",
            "Unfortunately, your payment could not be completed.",
            <Stack w="100%" gap="md">
                <Alert
                    color="red"
                    title="Transaction Unsuccessful"
                    icon={<AlertCircle size={18} />}
                >
                    Please check your payment method or try again
                    with a different payment option.
                </Alert>

                <Button fullWidth onClick={handleHome}>
                    Return to Home
                </Button>
            </Stack>
        );
    }

    if (data === "SUCCESS") {

        return renderLayout(
            <Check size={36} />,
            "green",
            "Payment Successful!",
            "Your payment has been received successfully. We're preparing your booking confirmation.",
            <Stack w="100%" align="center" gap="md">
                <Alert
                    color="green"
                    title="Payment Confirmed"
                    icon={<ShieldCheck size={18} />}
                    w="100%"
                >
                    Your transaction was successful.
                    Redirecting you shortly...
                </Alert>

                <Loader size="sm" color="green" />

                <Text size="xs" c="dimmed">
                    Please wait...
                </Text>
            </Stack>
        );
    }

    return renderLayout(
        <AlertCircle size={36} />,
        "orange",
        "Unknown Payment Status",
        "We received an unexpected response while checking your payment.",
        <Button
            fullWidth
            leftSection={<RefreshCw size={18} />}
            onClick={handleRetry}
        >
            Check Again
        </Button>
    );
}
