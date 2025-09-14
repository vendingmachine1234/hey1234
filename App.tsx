
import React, { useState, useEffect, useMemo } from 'react';

import type {
    RoomInfo,
    SearchCriteria,
    BookingDetails,
    Activity,
    ClientView,
    AdminView,
    UserRole,
    BookingActivity,
    SignupActivity,
    SignupDetails,
    Destination,
    ChatMessage,
    ChatActivity,
} from './types';
import { ROOM_DETAILS } from './constants';

import ClientLayout from './layouts/ClientLayout';
import AdminLayout from './layouts/AdminLayout';
import HomePage from './pages/HomePage';
import HotelListPage from './pages/HotelListPage';
import HotelDetailPage from './pages/HotelDetailPage';
import ExplorePage from './pages/ExplorePage';
import ServicesPage from './pages/ServicesPage';
import AboutPage from './pages/AboutPage';
import RoomsPage from './pages/RoomsPage';
import MyBookingsPage from './pages/MyBookingsPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminChatPage from './pages/admin/AdminChatPage';
import AdminHistoryPage from './pages/admin/AdminHistoryPage';
import AuthModal from './components/auth/AuthModal';
import FullScreenLoader from './components/shared/FullScreenLoader';


// AI Service
import { 
    initializeFirebase, getLogoFromDB, saveLogoToDB, getDestinationsFromDB, saveDestinationsToDB, 
    getHeroImageFromDB, saveHeroImageToDB, getRoomDetailsFromDB, saveRoomDetailsToDB, 
    getBirrellsLogoFromDB, saveBirrellsLogoToDB, getMapImageUrlFromDB, saveMapImageUrlToDB,
    listenToBookings, listenToSignups, listenToChats,
    saveBooking, updateBooking, deleteBooking,
    saveSignup, updateSignup, deleteSignup,
    saveChat, updateChat,
    getUserProfileByEmail,
    onAuthStateChangedListener,
    signInWithEmail,
    signUpWithEmail,
    signOutUser
} from './services/firebaseService';

const initialDestinations: Destination[] = [
    { name: 'El Nido, Philippines', image: '/image/dest-elnido.jpg' },
    { name: 'Boracay, Philippines', image: '/image/dest-boracay.jpg' },
    { name: 'Siargao, Philippines', image: '/image/dest-siargao.jpg' },
    { name: 'Cebu, Philippines', image: '/image/dest-cebu.jpg' },
    { name: 'Batanes, Philippines', image: '/image/dest-batanes.jpg' },
];


const App: React.FC = () => {
    // View Management
    const [view, setView] = useState<{ type: 'client' | 'admin'; page: ClientView | AdminView }>({ type: 'client', page: 'home' });
    const [previousView, setPreviousView] = useState<ClientView | null>(null);
    
    // User & Auth State
    const [userRole, setUserRole] = useState<UserRole | null>(null);
    const [userName, setUserName] = useState<string | null>(null);
    const [logoUrl, setLogoUrl] = useState<string>('');
    const [heroImageUrl, setHeroImageUrl] = useState<string>('');
    const [birrellsLogoUrl, setBirrellsLogoUrl] = useState<string>('');
    const [mapImageUrl, setMapImageUrl] = useState<string>('');

    // Real-time Data State
    const [bookings, setBookings] = useState<BookingActivity[]>([]);
    const [signups, setSignups] = useState<SignupActivity[]>([]);
    const [chats, setChats] = useState<ChatActivity[]>([]);

    // Static Data State
    const [roomDetails, setRoomDetails] = useState<RoomInfo[]>([]);
    const [destinations, setDestinations] = useState<Destination[]>([]);
    
    // UI & Search State
    const [rooms, setRooms] = useState<RoomInfo[]>([]); // Search results
    const [selectedRoom, setSelectedRoom] = useState<RoomInfo | null>(null);
    const [searchCriteria, setSearchCriteria] = useState<SearchCriteria | null>(null);
    const [isBookingSidebarOpen, setIsBookingSidebarOpen] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [isStaticDataLoading, setIsStaticDataLoading] = useState(true);
    const [isAuthLoading, setIsAuthLoading] = useState(true);
    
    const activities = useMemo(() => {
        const combined = [...bookings, ...signups, ...chats];
        // Filter out the auto-created admin user from the activity feed
        const filtered = combined.filter(activity => activity.description !== 'Admin user auto-created.');
        return filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [bookings, signups, chats]);

    const roomOptions = useMemo(() => roomDetails.map(room => ({
        id: room.id,
        name: `${room.shortName} - ${room.capacity} guest${room.capacity > 1 ? 's' : ''}`,
        capacity: room.capacity,
    })), [roomDetails]);

    const allAmenities = useMemo(() => {
        const amenities = roomDetails.flatMap(room => room.amenities);
        const uniqueAmenities = [...new Set(amenities)].sort();
        return uniqueAmenities.map(amenity => ({ name: amenity }));
    }, [roomDetails]);

    // Effect for initializing Firebase and fetching static data
    useEffect(() => {
        initializeFirebase();
        
        const fetchStaticData = async () => {
            try {
                const storedLogoUrl = await getLogoFromDB();
                setLogoUrl(storedLogoUrl || '');

                const storedDests = await getDestinationsFromDB();
                if (storedDests) setDestinations(storedDests);
                else {
                    await saveDestinationsToDB(initialDestinations);
                    setDestinations(initialDestinations);
                }

                const storedHeroUrl = await getHeroImageFromDB();
                setHeroImageUrl(storedHeroUrl || '/image/hero-main.jpg');

                const storedBirrellsLogoUrl = await getBirrellsLogoFromDB();
                setBirrellsLogoUrl(storedBirrellsLogoUrl || '');
                
                const storedMapImageUrl = await getMapImageUrlFromDB();
                setMapImageUrl(storedMapImageUrl || '/image/map-placeholder.jpg');

                const storedRoomDetails = await getRoomDetailsFromDB();
                if (storedRoomDetails) setRoomDetails(storedRoomDetails);
                else {
                    await saveRoomDetailsToDB(ROOM_DETAILS);
                    setRoomDetails(ROOM_DETAILS);
                }
            } catch (error) {
                console.error("Could not fetch static data from Firebase:", error);
                setDestinations(initialDestinations);
                setHeroImageUrl('/image/hero-main.jpg');
                setMapImageUrl('/image/map-placeholder.jpg');
                setRoomDetails(ROOM_DETAILS);
            } finally {
                setIsStaticDataLoading(false);
            }
        };
        
        fetchStaticData();
    }, []);

    // Effect for Firebase Auth state listener
    useEffect(() => {
        const unsubscribe = onAuthStateChangedListener(async (user) => {
            if (user && user.email) {
                const userProfile = await getUserProfileByEmail(user.email);
                if (userProfile) {
                    setUserName(userProfile.details.userName);
                    const role = userProfile.details.email === 'admin@example.com' ? 'admin' : 'user';
                    setUserRole(role);
                    if (role === 'admin' && view.type !== 'admin') {
                       setView({ type: 'admin', page: 'dashboard' });
                    }
                } else if (user.email === 'admin@example.com' && !userProfile) {
                    // This handles the case where the admin logs in for the first time
                    // The profile will be created in handleLogin
                } else {
                    // Auth user exists but no profile, could be a failed signup. Sign out.
                    console.warn("User authenticated but no profile found. Signing out.");
                    await signOutUser();
                }
            } else {
                setUserRole(null);
                setUserName(null);
                setView({ type: 'client', page: 'home' });
            }
            setIsAuthLoading(false);
        });

        return unsubscribe; // Cleanup subscription on component unmount
    }, [view.type]);

    // Effect for setting up real-time listeners
    useEffect(() => {
        const unsubscribeBookings = listenToBookings(setBookings);
        const unsubscribeSignups = listenToSignups(setSignups);
        const unsubscribeChats = listenToChats(setChats);
    
        return () => {
            unsubscribeBookings();
            unsubscribeSignups();
            unsubscribeChats();
        };
    }, []);

    // Effect to keep selectedRoom in sync with master roomDetails list
    useEffect(() => {
        if (selectedRoom) {
            const updatedSelectedRoom = roomDetails.find(r => r.id === selectedRoom.id);
            if (updatedSelectedRoom) setSelectedRoom(updatedSelectedRoom);
        }
    }, [roomDetails, selectedRoom?.id]);

    const userBookings = useMemo(() => 
        bookings.filter(b => b.details.guestName === userName)
    , [bookings, userName]);
    
    const currentUserChat = useMemo((): ChatMessage[] => {
        if (!userName) return [];
        return chats
            .filter(c => c.details && c.details.userName === userName)
            .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
            .map(activity => ({
                id: activity.id,
                text: activity.details.message,
                sender: activity.details.sender,
                timestamp: activity.timestamp,
                userName: activity.details.sender === 'user' ? userName : 'Admin',
                seen: activity.details.seen,
            }));
    }, [chats, userName]);

    const hasConfirmedBookings = useMemo(() =>
        userBookings.some(b => b.details.status === 'confirmed'),
    [userBookings]);

    // Handlers
    const handleNavigate = (page: ClientView) => setView({ type: 'client', page });
    const handleAdminNavigate = (page: AdminView) => setView({ type: 'admin', page });

    const handleLogin = async (email: string, password: string): Promise<void> => {
        const cleanedEmail = email.toLowerCase().trim();
    
        try {
            await signInWithEmail(cleanedEmail, password);
        } catch (error: any) {
            let errorCode = error.code;
            // Normalize error for modern Firebase Auth which returns a generic error in a JSON string
            if (!errorCode && typeof error.message === 'string' && error.message.includes("INVALID_LOGIN_CREDENTIALS")) {
                errorCode = 'auth/invalid-credential';
            }
    
            // Main logic for handling invalid credentials
            if (errorCode === 'auth/invalid-credential') {
                if (cleanedEmail === 'admin@example.com') {
                    // Special handling for the admin user
                    const adminProfile = await getUserProfileByEmail(cleanedEmail);
                    if (adminProfile) {
                        // Profile exists, so it must be a wrong password.
                        throw new Error("Invalid password for admin. Hint: The default password is 'admin'.");
                    } else {
                        // No profile exists. This is a first-time setup for the admin.
                        try {
                            // Create the Firebase Auth user first.
                            await signUpWithEmail(cleanedEmail, 'admin'); 
                            
                            // Then create the profile in the Realtime Database.
                            const adminSignup: Omit<SignupActivity, 'id'> = {
                                timestamp: new Date(),
                                type: 'signup',
                                details: { userName: 'Admin User', email: cleanedEmail, avatar: `https://i.pravatar.cc/150?u=${cleanedEmail}` },
                                description: `Admin user auto-created.`,
                            };
                            await saveSignup(adminSignup);
                            
                            // Instruct the user on the next step.
                            throw new Error("Admin account created. Please sign in now with the default password: 'admin'");
    
                        } catch(signupError: any) {
                            // This catch block handles potential issues during the admin creation process.
                            if (signupError.code === 'auth/email-already-in-use') {
                                // This state means the Auth user existed but the DB profile didn't (e.g., from a failed previous attempt).
                                // In this case, the original login failure must have been due to a wrong password.
                                throw new Error("Invalid password for admin. Hint: The default password is 'admin'.");
                            }
                            // For other signup errors, provide a generic message.
                            console.error("Admin creation failed:", signupError);
                            throw new Error("An error occurred while creating the admin account.");
                        }
                    }
                } else {
                    // For regular users, provide a generic and secure message.
                    throw new Error("Invalid email or password. Please try again or sign up.");
                }
            } else {
                // For all other Firebase errors, log them and provide a generic message.
                console.error("Firebase Login Error:", error);
                throw new Error("An unexpected authentication error occurred. Please try again.");
            }
        }
    };

    const handleLogout = async () => {
        await signOutUser();
    };

    const handleSignup = async (name: string, email: string, password: string): Promise<void> => {
        const cleanedEmail = email.toLowerCase().trim();
        const userProfileExists = await getUserProfileByEmail(cleanedEmail);
        
        if (userProfileExists) {
            throw new Error("An account with this email already exists in our records. Please sign in.");
        }
        
        try {
            await signUpWithEmail(cleanedEmail, password);
            // After successful auth creation, save profile to RTDB
            const newSignup: Omit<SignupActivity, 'id'> = {
                timestamp: new Date(),
                type: 'signup',
                details: {
                    userName: name,
                    email: cleanedEmail,
                    avatar: `https://i.pravatar.cc/150?u=${cleanedEmail}`,
                },
                description: `${name} signed up.`,
            };
            await saveSignup(newSignup);
        } catch (error: any) {
            if (error.code === 'auth/email-already-in-use') {
                throw new Error("An account with this email already exists. Please sign in.");
            }
            throw new Error(error.message || "An unknown error occurred during signup.");
        }
    };
    
    const handleUpdateUser = async (id: string, updates: Partial<Omit<SignupActivity, 'id'>>) => {
        const originalUser = signups.find(s => s.id === id);
        if (!originalUser) return;
    
        const finalUpdates: Partial<SignupActivity> = {
            ...updates,
            details: { ...originalUser.details, ...updates.details },
        };
        await updateSignup(id, finalUpdates);
    };
    
    const handleDeleteUser = async (id: string) => {
        await deleteSignup(id);
    };

    const handleSearch = (criteria: SearchCriteria) => {
        setIsSearching(true);
        setSearchCriteria(criteria);
        handleNavigate('list');
        setIsBookingSidebarOpen(false);
        setRooms([]);

        setTimeout(() => {
            const selectedRoomOption = roomOptions.find(option => option.name === criteria.roomSelection);
            if (selectedRoomOption) {
                const filtered = roomDetails.filter(room => room.id === selectedRoomOption.id);
                setRooms(filtered);
            } else {
                setRooms([]);
            }
            setIsSearching(false);
        }, 1500);
    };

    const handleSelectRoom = (room: RoomInfo) => {
        setPreviousView(view.page as ClientView);
        setSelectedRoom(room);
        handleNavigate('details');
    };
    
    const handleBackFromDetails = () => {
        handleNavigate(previousView || 'home');
    };

    const handleBookingConfirmed = async (details: Omit<BookingDetails, 'status'>) => {
        const newBooking: Omit<BookingActivity, 'id'> = {
            type: 'booking',
            timestamp: new Date(),
            details: { ...details, status: 'pending' },
            description: `${details.guestName} requested to book ${roomDetails.find(r => r.id === details.roomId)?.name}.`
        };
        await saveBooking(newBooking);
    };
    
    const handleUpdateBooking = async (id: string, updates: Partial<Omit<BookingActivity, 'id'>>) => {
        const originalBooking = bookings.find(b => b.id === id);
        if (!originalBooking) return;
    
        const roomName = roomDetails.find(r => r.id === (updates.details?.roomId || originalBooking.details.roomId))?.name || 'a room';
        let description = updates.description || originalBooking.description;
    
        if (updates.details?.status && updates.details.status !== originalBooking.details.status) {
            switch (updates.details.status) {
                case 'confirmed': description = `Booking for ${originalBooking.details.guestName} (${roomName}) was confirmed.`; break;
                case 'cancelled': description = `Booking for ${originalBooking.details.guestName} (${roomName}) was cancelled by admin.`; break;
                case 'reserved': description = `Booking for ${originalBooking.details.guestName} (${roomName}) was marked as reserved.`; break;
            }
        }
    
        const finalUpdates: Partial<BookingActivity> = {
            ...updates,
            details: { ...originalBooking.details, ...updates.details },
            description,
            timestamp: new Date(),
        };
    
        await updateBooking(id, finalUpdates);
    };

    const handleCancelBooking = async (bookingId: string, currentDetails: BookingDetails) => {
        const roomName = roomDetails.find(r => r.id === currentDetails.roomId)?.name || 'a room';
        await handleUpdateBooking(bookingId, {
            details: { ...currentDetails, status: 'cancelled' },
            description: `${currentDetails.guestName} cancelled the booking for ${roomName}.`,
        });
    };

    const handleDeleteBooking = async (id: string) => {
        await deleteBooking(id);
    };

    const handleSendMessage = async (text: string) => {
        if (!userName) return;
        
        const hasSentMessageBefore = chats.some(c => c.details && c.details.userName === userName && c.details.sender === 'user');

        const userMessage: Omit<ChatActivity, 'id'> = {
            type: 'chat',
            timestamp: new Date(),
            details: { userName, message: text, sender: 'user', seen: false },
            description: `${userName} sent a message: "${text}"`,
        };
        await saveChat(userMessage);

        if (!hasSentMessageBefore) {
            const botResponse: Omit<ChatActivity, 'id'> = {
                type: 'chat',
                timestamp: new Date(Date.now() + 1000),
                details: { userName, message: "Thanks for your message! An admin will be with you shortly.", sender: 'admin', seen: false },
                description: `Auto-reply sent to ${userName}.`,
            };
            await saveChat(botResponse);
        }
    };
    
    const handleAdminSendMessage = async (recipientUserName: string, text: string) => {
        const adminMessage: Omit<ChatActivity, 'id'> = {
            type: 'chat',
            timestamp: new Date(),
            details: { userName: recipientUserName, message: text, sender: 'admin', seen: false },
            description: `Admin sent a message to ${recipientUserName}: "${text}"`,
        };
        await saveChat(adminMessage);
    };

    const handleMarkUserChatAsSeen = async () => {
        if (!userName) return;
        const unseenMessages = chats.filter(c => c.details && c.details.userName === userName && c.details.sender === 'admin' && !c.details.seen);
        for (const msg of unseenMessages) {
            await updateChat(msg.id, { details: { ...msg.details, seen: true } });
        }
    };
    
    const handleMarkAdminChatAsSeen = async (clientUserName: string) => {
        const unseenMessages = chats.filter(c => c.details && c.details.userName === clientUserName && c.details.sender === 'user' && !c.details.seen);
        for (const msg of unseenMessages) {
            await updateChat(msg.id, { details: { ...msg.details, seen: true } });
        }
    };
    
    // --- Static Content Handlers ---
    const handleLogoChange = async (newLogoUrl: string) => { setLogoUrl(newLogoUrl); await saveLogoToDB(newLogoUrl); };
    const handleBirrellsLogoChange = async (newLogoUrl: string) => { setBirrellsLogoUrl(newLogoUrl); await saveBirrellsLogoToDB(newLogoUrl); };
    const handleHeroImageChange = async (newHeroUrl: string) => { setHeroImageUrl(newHeroUrl); await saveHeroImageToDB(newHeroUrl); };
    const handleMapImageChange = async (newImageUrl: string) => { setMapImageUrl(newImageUrl); await saveMapImageUrlToDB(newImageUrl); };
    const handleDestinationImageChange = async (index: number, newImageUrl: string) => {
        const updatedDestinations = [...destinations];
        updatedDestinations[index] = { ...updatedDestinations[index], image: newImageUrl };
        setDestinations(updatedDestinations);
        await saveDestinationsToDB(updatedDestinations);
    };
    const handleRoomImageChange = async (roomId: string, imageIndex: number, newImageUrl: string) => {
        const updatedDetails = roomDetails.map(room => {
            if (room.id === roomId) {
                const newImageUrls = [...room.imageUrls];
                newImageUrls[imageIndex] = newImageUrl;
                return { ...room, imageUrls: newImageUrls };
            }
            return room;
        });
        setRoomDetails(updatedDetails);
        await saveRoomDetailsToDB(updatedDetails);
    };

    // --- Page Rendering ---
    const renderClientPage = () => {
        switch (view.page) {
            case 'home':
                return <HomePage 
                    onSearch={handleSearch} 
                    destinations={destinations} 
                    onDestinationImageChange={handleDestinationImageChange}
                    heroImageUrl={heroImageUrl}
                    onHeroImageChange={handleHeroImageChange}
                    roomOptions={roomOptions}
                    isLoading={isStaticDataLoading}
                    birrellsLogoUrl={birrellsLogoUrl}
                    onBirrellsLogoChange={handleBirrellsLogoChange}
                    onBookNowClick={() => setIsBookingSidebarOpen(true)}
                />;
            case 'list':
                if (!searchCriteria) {
                    handleNavigate('home');
                    return null;
                }
                return <HotelListPage rooms={rooms} criteria={searchCriteria} onSelectRoom={handleSelectRoom} onNavigateHome={() => handleNavigate('home')} isSearching={isSearching} onRoomImageChange={handleRoomImageChange} />;
            case 'details':
                if (!selectedRoom) {
                    handleNavigate(previousView || 'list');
                    return null;
                }
                return <HotelDetailPage 
                    room={selectedRoom} 
                    onBack={handleBackFromDetails} 
                    onBookingConfirmed={handleBookingConfirmed} 
                    userName={userName}
                    searchCriteria={searchCriteria}
                    previousView={previousView}
                    onRoomImageChange={handleRoomImageChange}
                    bookings={bookings}
                />;
            case 'explore':
                return <ExplorePage onNavigateHome={() => handleNavigate('home')} />;
            case 'services':
                return <ServicesPage onNavigateHome={() => handleNavigate('home')} />;
            case 'about':
                return <AboutPage onNavigateHome={() => handleNavigate('home')} />;
            case 'rooms':
                return <RoomsPage rooms={roomDetails} onSelectRoom={handleSelectRoom} onRoomImageChange={handleRoomImageChange} allAmenities={allAmenities} isLoading={isStaticDataLoading} mapImageUrl={mapImageUrl} onMapImageChange={handleMapImageChange} />;
            case 'my-bookings':
                return <MyBookingsPage bookings={userBookings} userName={userName} onSelectRoom={handleSelectRoom} onCancelBooking={handleCancelBooking} rooms={roomDetails} onRoomImageChange={handleRoomImageChange} />;
            default:
                return <HomePage 
                    onSearch={handleSearch} 
                    destinations={destinations} 
                    onDestinationImageChange={handleDestinationImageChange} 
                    heroImageUrl={heroImageUrl}
                    onHeroImageChange={handleHeroImageChange}
                    roomOptions={roomOptions}
                    isLoading={isStaticDataLoading}
                    birrellsLogoUrl={birrellsLogoUrl}
                    onBirrellsLogoChange={handleBirrellsLogoChange}
                    onBookNowClick={() => setIsBookingSidebarOpen(true)}
                />;
        }
    };

    const renderAdminPage = () => {
        switch (view.page) {
            case 'dashboard':
                return <AdminDashboardPage activities={activities} bookings={bookings} />;
            case 'bookings':
                return <AdminBookingsPage bookings={bookings} onUpdateBooking={handleUpdateBooking} onDeleteBooking={handleDeleteBooking} rooms={roomDetails} />;
            case 'history':
                return <AdminHistoryPage bookings={bookings} />;
            case 'users':
                return <AdminUsersPage activities={activities} onUpdate={handleUpdateUser} onDelete={handleDeleteUser} />;
            case 'settings':
                return <AdminSettingsPage />;
            case 'chat':
                return <AdminChatPage 
                    activities={activities} 
                    onAdminSendMessage={handleAdminSendMessage}
                    onMarkAdminChatAsSeen={handleMarkAdminChatAsSeen}
                />;
            default:
                return <AdminDashboardPage activities={activities} bookings={bookings} />;
        }
    };
    
    const hasUnreadAdminMessages = useMemo(() => 
        chats.some(c => c.details && c.details.sender === 'user' && !c.details.seen)
    , [chats]);
    
    if (isStaticDataLoading || isAuthLoading) {
        return <FullScreenLoader message="Loading Application..." />;
    }

    if (!userRole) {
        return <AuthModal onLogin={handleLogin} onSignup={handleSignup} />;
    }

    if (view.type === 'admin') {
        return (
            <AdminLayout
                activeView={view.page as AdminView}
                onNavigate={handleAdminNavigate}
                onLogout={handleLogout}
                onSwitchToClient={() => setView({ type: 'client', page: 'home' })}
                totalBookings={bookings.length}
                totalUsers={signups.length}
                hasUnreadMessages={hasUnreadAdminMessages}
                logoUrl={logoUrl}
                onLogoChange={handleLogoChange}
            >
                {renderAdminPage()}
            </AdminLayout>
        );
    }
    
    return (
        <ClientLayout
            activeView={view.page as ClientView}
            onNavigate={handleNavigate}
            userRole={userRole}
            userName={userName}
            onLogout={handleLogout}
            onSwitchToAdmin={() => setView({ type: 'admin', page: 'dashboard' })}
            isBookingSidebarOpen={isBookingSidebarOpen}
            onToggleBookingSidebar={() => setIsBookingSidebarOpen(p => !p)}
            onHeaderBookNowClick={() => setIsBookingSidebarOpen(true)}
            onSearch={handleSearch}
            onSelectRoom={handleSelectRoom}
            hasConfirmedBookings={hasConfirmedBookings}
            logoUrl={logoUrl}
            // Fix: Pass the correct handler function for changing the logo.
            onLogoChange={handleLogoChange}
            userChat={currentUserChat}
            onSendMessage={handleSendMessage}
            onMarkChatAsSeen={handleMarkUserChatAsSeen}
            roomOptions={roomOptions}
        >
            {renderClientPage()}
        </ClientLayout>
    );
};

export default App;
