

import React, { useState, useMemo, useRef, useEffect } from 'react';
import type { Activity, ChatActivity, SignupActivity, SignupDetails } from '../../types';
import { UserCircleIcon, ChatBubbleOvalLeftEllipsisIcon, PaperAirplaneIcon, HeadsetIcon, BackIcon } from '../../components/icons';
import ImageWithLoader from '../../components/shared/ImageWithLoader';

interface AdminChatPageProps {
    activities: Activity[];
    onAdminSendMessage: (recipientUserName: string, text: string) => void;
    onMarkAdminChatAsSeen: (clientUserName: string) => void;
}

interface Conversation {
    key: string; // userName of the client
    lastMessageTimestamp: Date;
    messages: ChatActivity[];
    userDetails: SignupDetails | null;
    unreadCount: number;
}

const AdminAvatar: React.FC = () => (
    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
        <HeadsetIcon className="w-6 h-6 text-white" />
    </div>
);

const UserAvatar: React.FC<{ user: SignupDetails | null }> = ({ user }) => {
    if (user?.avatar) {
        return <ImageWithLoader src={user.avatar} className="w-10 h-10 rounded-full" />;
    }
    return (
        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
            <UserCircleIcon className="w-8 h-8 text-gray-400" />
        </div>
    );
}

const AdminChatPage: React.FC<AdminChatPageProps> = ({ activities, onAdminSendMessage, onMarkAdminChatAsSeen }) => {
    const [selectedConversationKey, setSelectedConversationKey] = useState<string | null>(null);
    const [messageText, setMessageText] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const conversations = useMemo((): Conversation[] => {
        const grouped: { [userName: string]: { messages: ChatActivity[]; userDetails: SignupDetails | null } } = {};
        const signups = activities.filter((a): a is SignupActivity => a.type === 'signup');
        const allChatMessages = activities.filter((a): a is ChatActivity => a.type === 'chat' && !!a.details);

        allChatMessages.forEach(msg => {
            const clientName = msg.details.userName;
            if (clientName === 'Admin User') return; // Skip admin user's own potential chats

            if (!grouped[clientName]) {
                const userSignup = signups.find(u => u.details && u.details.userName === clientName);
                grouped[clientName] = {
                    messages: [],
                    userDetails: userSignup ? userSignup.details : { userName: clientName, email: 'N/A', avatar: '' }
                };
            }
            grouped[clientName].messages.push(msg);
        });
        
        const conversationArray = Object.entries(grouped).map(([userName, data]) => {
            const sortedMessages = [...data.messages].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
            const unreadCount = sortedMessages.filter(m => m.details.sender === 'user' && !m.details.seen).length;
            return {
                key: userName,
                messages: sortedMessages,
                userDetails: data.userDetails,
                lastMessageTimestamp: sortedMessages[sortedMessages.length - 1]?.timestamp || new Date(0),
                unreadCount,
            };
        });

        // Sort conversations by the most recent message
        return conversationArray.sort((a, b) => b.lastMessageTimestamp.getTime() - a.lastMessageTimestamp.getTime());

    }, [activities]);

    const selectedConversation = useMemo(() => {
        return conversations.find(c => c.key === selectedConversationKey) || null;
    }, [selectedConversationKey, conversations]);

    useEffect(() => {
        if (selectedConversationKey) {
            onMarkAdminChatAsSeen(selectedConversationKey);
        }
    }, [selectedConversationKey, onMarkAdminChatAsSeen]);
    
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [selectedConversation]);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (messageText.trim() && selectedConversationKey) {
            onAdminSendMessage(selectedConversationKey, messageText.trim());
            setMessageText('');
        }
    };

    return (
        <div className="flex h-[calc(100vh-10rem)] bg-white rounded-lg shadow-md overflow-hidden">
            {/* Sidebar with conversation list - Hidden on mobile when a conversation is selected */}
            <aside className={`w-full md:w-1/3 border-r flex flex-col transition-all duration-300 ${selectedConversationKey ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-4 border-b">
                    <h1 className="text-xl font-bold text-gray-800">Conversations ({conversations.length})</h1>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {conversations.map(convo => (
                        <button
                            key={convo.key}
                            onClick={() => setSelectedConversationKey(convo.key)}
                            className={`w-full text-left p-4 flex items-center gap-3 transition-colors ${selectedConversationKey === convo.key ? 'bg-primary/10' : 'hover:bg-gray-50'}`}
                        >
                            <div className="relative flex-shrink-0">
                                <UserAvatar user={convo.userDetails} />
                                {convo.unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold">
                                        {convo.unreadCount}
                                    </span>
                                )}
                            </div>
                            <div className="flex-1 truncate">
                                <p className="font-semibold text-gray-900 truncate">{convo.userDetails?.userName}</p>
                                <p className="text-sm text-gray-500 truncate">{convo.messages[convo.messages.length - 1]?.details.message}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </aside>

            {/* Main chat window - Hidden on mobile unless a conversation is selected */}
            <main className={`w-full md:w-2/3 flex-col ${selectedConversationKey ? 'flex' : 'hidden md:flex'}`}>
                {selectedConversation ? (
                    <>
                        <header className="p-4 border-b flex items-center gap-3">
                            <button 
                                onClick={() => setSelectedConversationKey(null)} 
                                className="md:hidden p-2 text-gray-600 hover:text-gray-900 -ml-2"
                                aria-label="Back to conversations"
                            >
                                <BackIcon className="w-6 h-6" />
                            </button>
                            <UserAvatar user={selectedConversation.userDetails} />
                            <div>
                                <h2 className="font-bold text-lg text-gray-800">{selectedConversation.key}</h2>
                                {selectedConversation.userDetails?.email !== 'N/A' && <p className="text-sm text-gray-500">{selectedConversation.userDetails?.email}</p>}
                            </div>
                        </header>
                        <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-4">
                            {selectedConversation.messages.map(msg => (
                                <div key={msg.id} className={`flex items-end gap-3 ${msg.details.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                                    {msg.details.sender === 'user' && <UserAvatar user={selectedConversation.userDetails} />}
                                    <div className={`max-w-md px-4 py-3 rounded-2xl ${
                                        msg.details.sender === 'admin' 
                                            ? 'bg-primary text-white rounded-br-none' 
                                            : 'bg-white text-gray-800 rounded-bl-none shadow-sm'
                                    }`}>
                                        <p className="text-sm break-words">{msg.details.message}</p>
                                    </div>
                                    {msg.details.sender === 'admin' && <AdminAvatar />}
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>
                        <footer className="p-4 border-t bg-white">
                             <form onSubmit={handleSendMessage} className="relative flex items-center">
                                <input
                                    type="text"
                                    value={messageText}
                                    onChange={(e) => setMessageText(e.target.value)}
                                    placeholder={`Message ${selectedConversation.key}...`}
                                    className="w-full pl-4 pr-12 py-3 border-gray-200 border rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary transition-shadow text-gray-900"
                                    aria-label="Chat input"
                                />
                                <button 
                                    type="submit" 
                                    className="absolute right-2 bg-primary text-white p-2 rounded-full hover:bg-primary-dark transition-colors disabled:opacity-50" 
                                    disabled={!messageText.trim()} 
                                    aria-label="Send message"
                                >
                                    <PaperAirplaneIcon className="w-5 h-5" />
                                </button>
                            </form>
                        </footer>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-gray-50">
                        <ChatBubbleOvalLeftEllipsisIcon className="w-20 h-20 text-gray-300 mb-4" />
                        <h2 className="text-xl font-semibold text-gray-700">Select a conversation</h2>
                        <p className="text-gray-500 mt-2 max-w-sm">Choose a user from the list on the left to view their messages and reply.</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminChatPage;
