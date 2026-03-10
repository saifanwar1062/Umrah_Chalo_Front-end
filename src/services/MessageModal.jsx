import React from 'react';
import { AlertTriangle, Info, AlertCircle, CheckCircle as SuccessIcon, X } from 'lucide-react';


// Message Modal Component
const MessageModal = ({ isOpen, onClose, type = 'info', title, message, showCloseButton = true }) => {
    if (!isOpen) return null;

    const getModalStyles = () => {
        switch (type) {
            case 'error':
                return {
                    icon: <AlertCircle className="w-6 h-6" />,
                    iconColor: 'text-red-500',
                    bgColor: 'bg-red-50',
                    borderColor: 'border-red-200',
                    buttonColor: 'bg-red-600 hover:bg-red-700'
                };
            case 'warning':
                return {
                    icon: <AlertTriangle className="w-6 h-6" />,
                    iconColor: 'text-yellow-500',
                    bgColor: 'bg-yellow-50',
                    borderColor: 'border-yellow-200',
                    buttonColor: 'bg-yellow-600 hover:bg-yellow-700'
                };
            case 'success':
                return {
                    icon: <SuccessIcon className="w-6 h-6" />,
                    iconColor: 'text-green-500',
                    bgColor: 'bg-green-50',
                    borderColor: 'border-green-200',
                    buttonColor: 'bg-green-600 hover:bg-green-700'
                };
            case 'info':
            default:
                return {
                    icon: <Info className="w-6 h-6" />,
                    iconColor: 'text-blue-500',
                    bgColor: 'bg-blue-50',
                    borderColor: 'border-blue-200',
                    buttonColor: 'bg-blue-600 hover:bg-blue-700'
                };
        }
    };

    const styles = getModalStyles();

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 transition-opacity"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 transform transition-all">
                {/* Close button */}
                {showCloseButton && (
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}

                {/* Content */}
                <div className="p-6">
                    <div className="flex items-start space-x-4">
                        <div className={`flex-shrink-0 ${styles.iconColor}`}>
                            {styles.icon}
                        </div>

                        <div className="flex-1">
                            {title && (
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                    {title}
                                </h3>
                            )}

                            <div className="text-gray-600 text-sm leading-relaxed">
                                {typeof message === 'string' ? (
                                    <p>{message}</p>
                                ) : Array.isArray(message) ? (
                                    <ul className="list-disc list-inside space-y-1">
                                        {message.map((msg, index) => (
                                            <li key={index}>{msg}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div>
                                        {Array.isArray(message) && message.length > 0 ? (
                                            <ul className="list-disc list-inside space-y-1">
                                                {message.map((msg, index) =>
                                                    typeof msg === 'string' ? <li key={index}>{msg}</li> : null
                                                )}
                                            </ul>
                                        ) : (
                                            <p>Unexpected error format.</p>
                                        )}

                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Action Button */}
                    <div className="mt-6 flex justify-end">
                        <button
                            onClick={onClose}
                            className={`px-4 py-2 text-white text-sm font-medium rounded-md transition-colors ${styles.buttonColor}`}
                        >
                            OK
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MessageModal;