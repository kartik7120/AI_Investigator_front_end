
import { AlertCircle } from "lucide-react";

interface ErrorModalProps {
    message?: string;
}

const ErrorModal = ({ message = "Something went wrong. Please try again later." }: ErrorModalProps) => {

    const handleOkay = () => {
        window.location.href = "/";
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                    <AlertCircle className="h-9 w-9 text-red-600" />
                </div>

                <h2 className="mb-3 text-2xl font-semibold text-gray-900">
                    Something Went Wrong!
                </h2>

                <p className="mb-7 text-sm leading-relaxed text-gray-600">
                    {message}
                </p>

                <button
                    onClick={handleOkay}
                    className="w-full rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700"
                >
                    OK
                </button>
            </div>
        </div>
    );
};

export default ErrorModal;
