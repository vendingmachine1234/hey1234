import React from 'react';
import Header from '../components/shared/Header';
import Footer from '../components/shared/Footer';
import BookingSidebar from '../components/booking/BookingSidebar';
import ChatWidget from '../components/chat/ChatWidget';
import type { UserRole, SearchCriteria, RoomInfo, ClientView, ChatMessage } from '../types';

interface ClientLayoutProps {
    children: React.ReactNode;
    activeView: ClientView;
    onNavigate: (view: ClientView) => void;
    userRole: UserRole | null;
    userName: string | null;
    onLogout: () => void;
    onSwitchToAdmin: () => void;
    isBookingSidebarOpen: boolean;
    onToggleBookingSidebar: () => void;
    onHeaderBookNowClick: () => void;
    onSearch: (criteria: SearchCriteria) => void;
    onSelectRoom: (room: RoomInfo) => void;
    hasConfirmedBookings: boolean;
    logoUrl: string;
    onLogoChange: (url: string) => void;
    userChat: ChatMessage[];
    onSendMessage: (text: string) => void;
    onMarkChatAsSeen: () => void;
    roomOptions: { id: string; name: string; capacity: number }[];
}

const ClientLayout: React.FC<ClientLayoutProps> = ({
    children,
    activeView,
    onNavigate,
    userRole,
    userName,
    onLogout,
    onSwitchToAdmin,
    isBookingSidebarOpen,
    onToggleBookingSidebar,
    onHeaderBookNowClick,
    onSearch,
    onSelectRoom,
    hasConfirmedBookings,
    logoUrl,
    onLogoChange,
    userChat,
    onSendMessage,
    onMarkChatAsSeen,
    roomOptions,
}) => {
    // Show the chat widget only on the home page and when the booking sidebar is closed.
    const showChatWidget = activeView === 'home' && !isBookingSidebarOpen;

    return (
        <div className="flex flex-col min-h-screen font-sans bg-gray-50">
            <Header
                onNavigate={onNavigate}
                userRole={userRole}
                userName={userName}
                onLogout={onLogout}
                onSwitchToAdmin={onSwitchToAdmin}
                onBookNowClick={onHeaderBookNowClick}
                onSelectRoom={onSelectRoom}
                hasConfirmedBookings={hasConfirmedBookings}
                logoUrl={logoUrl}
                onLogoChange={onLogoChange}
            />
            <main className="flex-grow">
                {children}
            </main>
            <Footer logoUrl={logoUrl} />
            <BookingSidebar 
                isOpen={isBookingSidebarOpen}
                onClose={onToggleBookingSidebar}
                onSearch={onSearch}
                roomOptions={roomOptions}
            />
            {showChatWidget && (
                <ChatWidget 
                    userRole={userRole}
                    messages={userChat}
                    onSendMessage={onSendMessage}
                    onMarkChatAsSeen={onMarkChatAsSeen}
                />
            )}
        </div>
    );
};

export default ClientLayout;