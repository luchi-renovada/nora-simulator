import React from 'react';

interface ChatLayoutProps {
    children: React.ReactNode;
    header: React.ReactNode;
    footer: React.ReactNode;
}

export const ChatLayout: React.FC<ChatLayoutProps> = ({ children, header, footer }) => {
    return (
        <div className="flex flex-col h-full bg-[#e5ddd5]">
            <div className="bg-[#00a884] p-4 text-white shadow-md z-10">
                {header}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {children}
            </div>
            <div className="bg-[#f0f2f5] min-h-[60px]">
                {footer}
            </div>
        </div>
    );
};
