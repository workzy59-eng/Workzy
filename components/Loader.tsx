import React, { useState, useEffect } from 'react';

const loadingMessages = [
    "Consulting global travel experts...",
    "Calibrating our AI compass...",
    "Finding hidden gems & local secrets...",
    "Forecasting your adventure's weather...",
    "Checking safety advisories...",
    "Crafting the perfect experience...",
    "Your personalized journey is almost ready...",
];

export const Loader: React.FC = () => {
    const [messageIndex, setMessageIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setMessageIndex(prevIndex => (prevIndex + 1) % loadingMessages.length);
        }, 2500);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
             <svg width="100" height="100" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="text-accent-primary">
                <g>
                    <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="1" strokeOpacity="0.3" />
                    <circle cx="12" cy="12" r="5.5" fill="none" stroke="currentColor" strokeWidth="1" strokeOpacity="0.5" />
                    <path d="M12 2 L12 5" stroke="currentColor" strokeWidth="1" />
                    <path d="M12 19 L12 22" stroke="currentColor" strokeWidth="1" />
                    <path d="M2 12 L5 12" stroke="currentColor" strokeWidth="1" />
                    <path d="M19 12 L22 12" stroke="currentColor" strokeWidth="1" />
                    <polygon points="12,6 14,12 12,18 10,12" fill="currentColor" opacity="0.8">
                         <animateTransform attributeName="transform" type="scale" values="1;1.2;1" dur="1.5s" repeatCount="indefinite" additive="sum" />
                         <animate attributeName="opacity" values="0.8;1;0.8" dur="1.5s" repeatCount="indefinite" />
                    </polygon>
                </g>
                <style>
                    {`
                        @keyframes pulse-ring {
                            0% { r: 9.5; opacity: 0.3; }
                            50% { r: 10.5; opacity: 0.1; }
                            100% { r: 9.5; opacity: 0.3; }
                        }
                        circle:first-of-type {
                            animation: pulse-ring 2s infinite;
                        }
                    `}
                </style>
            </svg>
            <p className="mt-6 text-text-primary text-lg font-semibold text-center px-4 transition-opacity duration-500">
                {loadingMessages[messageIndex]}
            </p>
        </div>
    );
};