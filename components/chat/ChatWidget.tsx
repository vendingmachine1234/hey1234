import React, { useState, useRef, useEffect } from 'react';
import type { UserRole, ChatMessage } from '../../types';
import { XMarkIcon, PaperAirplaneIcon, ChatBubbleLeftEllipsisIcon, HeadsetIcon } from '../icons';

interface ChatWidgetProps {
    userRole: UserRole | null;
    messages: ChatMessage[];
    onSendMessage: (text: string) => void;
    onMarkChatAsSeen: () => void;
}

// Moved AdminAvatar outside the component to prevent re-creation on every render.
const AdminAvatar: React.FC = () => (
    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
        <HeadsetIcon className="w-5 h-5 text-white" />
    </div>
);

const ChatWidget: React.FC<ChatWidgetProps> = ({ userRole, messages, onSendMessage, onMarkChatAsSeen }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [inputText, setInputText] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages, isOpen]);
    
    // Add a slight delay to the scroll on open to allow for animation
    useEffect(() => {
        if(isOpen) {
            onMarkChatAsSeen();
            setTimeout(scrollToBottom, 300);
        }
    }, [isOpen, onMarkChatAsSeen]);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (inputText.trim() && userRole) {
            onSendMessage(inputText);
            setInputText('');
        }
    };
    
    const toggleChat = () => setIsOpen(prev => !prev);

    return (
        <>
            <button
                onClick={toggleChat}
                className="fixed bottom-4 right-4 md:bottom-6 md:right-6 bg-primary text-white w-14 h-14 md:w-16 md:h-16 rounded-full shadow-lg flex items-center justify-center hover:bg-primary-dark transition-all duration-300 ease-in-out transform hover:scale-110 z-50"
                aria-label={isOpen ? "Close chat" : "Open chat"}
            >
                {isOpen ? <XMarkIcon className="w-7 h-7 md:w-8 md:h-8"/> : <ChatBubbleLeftEllipsisIcon className="w-7 h-7 md:w-8 md:h-8" />}
            </button>
            
            <div className={`fixed bottom-20 right-4 left-4 md:bottom-24 md:right-6 md:left-auto md:w-full max-w-sm bg-white rounded-2xl shadow-2xl transition-all duration-300 ease-in-out origin-bottom-right z-50 ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
                <div className="flex flex-col h-[70vh] max-h-[500px]">
                    <header className="bg-primary text-white p-4 rounded-t-2xl flex justify-between items-center shadow-md flex-shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <AdminAvatar />
                                <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-400 ring-2 ring-white"></span>
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">Customer Support</h3>
                                <p className="text-xs text-white/80">Admin is online</p>
                            </div>
                        </div>
                        <button onClick={toggleChat} aria-label="Close chat" className="p-1 rounded-full hover:bg-white/20 transition-colors">
                            <XMarkIcon className="w-6 h-6"/>
                        </button>
                    </header>
                    
                    <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-2">
                        {messages.map((msg) => (
                             <div key={msg.id}>
                                <div className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    {msg.sender === 'admin' && <AdminAvatar />}
                                    <div className={`max-w-xs px-4 py-3 rounded-2xl ${
                                        msg.sender === 'user' 
                                            ? 'bg-primary text-white rounded-br-none' 
                                            : 'bg-white text-gray-800 rounded-bl-none shadow-sm'
                                    }`}>
                                        <p className="text-sm break-words">{msg.text}</p>
                                    </div>
                                </div>
                                {msg.sender === 'user' && (
                                    <div className="flex justify-end pr-2 pt-1 h-5">
                                        {msg.seen ? (
                                            <div className="flex items-center gap-1.5">
                                                <p className="text-xs text-gray-500">Seen</p>
                                                <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                                                    <HeadsetIcon className="w-2.5 h-2.5 text-white" />
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-xs text-gray-500">Sent</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <footer className="p-3 border-t bg-white rounded-b-2xl">
                         {userRole && (
                            <form onSubmit={handleSendMessage} className="relative flex items-center">
                                <input
                                    type="text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    placeholder="Type a message..."
                                    className="w-full pl-4 pr-12 py-3 border-transparent rounded-full bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary transition-shadow text-gray-900"
                                    aria-label="Chat input"
                                />
                                <button 
                                    type="submit" 
                                    className="absolute right-2 bg-primary text-white p-2 rounded-full hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
                                    disabled={!inputText.trim()} 
                                    aria-label="Send message"
                                >
                                    <PaperAirplaneIcon className="w-5 h-5" />
                                </button>
                            </form>
                         )}
                    </footer>
                </div>
            </div>
        </>
    );
};

export default ChatWidget;