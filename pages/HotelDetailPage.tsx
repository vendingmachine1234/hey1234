import React, { useState, useEffect, useMemo, useRef } from 'react';
import type { RoomInfo, BookingDetails, SearchCriteria, ClientView, BookingActivity } from '../types';
import BookingModal from '../components/booking/BookingModal';
import { BackIcon, CheckCircleIcon, UsersIcon, InformationCircleIcon, PencilIcon } from '../components/icons';
import { getSeasonalPrice } from '../constants';
import ImageWithLoader from '../components/shared/ImageWithLoader';

interface HotelDetailPageProps {
    room: RoomInfo;
    onBack: () => void;
    onBookingConfirmed: (details: Omit<BookingDetails, 'status'>) => void;
    userName: string | null;
    searchCriteria: SearchCriteria | null;
    previousView: ClientView | null;
    onRoomImageChange: (roomId: string, imageIndex: number, newImageUrl: string) => void;
    bookings: BookingActivity[];
}

const AmenityItem: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="flex items-center gap-2 text-gray-700">
        <CheckCircleIcon className="w-5 h-5 text-green-500" />
        <span>{children}</span>
    </div>
);

const HotelDetailPage: React.FC<HotelDetailPageProps> = ({
    room,
    onBack,
    onBookingConfirmed,
    userName,
    searchCriteria,
    previousView,
    onRoomImageChange,
    bookings,
}) => {
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [isInfoVisible, setIsInfoVisible] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [editingImageIndex, setEditingImageIndex] = useState<number | null>(null);

    const isRoomAvailable = useMemo(() => {
        // A room is considered unavailable if there is an existing booking with a 'pending' or 'confirmed' status.
        const hasActiveBooking = bookings.some(
            booking => booking.details.roomId === room.id &&
                       (booking.details.status === 'pending' || booking.details.status === 'confirmed')
        );
        return !hasActiveBooking;
    }, [bookings, room.id]);

    const checkInDate = searchCriteria?.checkIn || new Date().toISOString().split('T')[0];
    const checkOutDate = useMemo(() => {
        if (searchCriteria?.checkOut) return searchCriteria.checkOut;
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    }, [searchCriteria]);

    const pricePerNight = useMemo(() => {
        return getSeasonalPrice(checkInDate, room.capacity);
    }, [room.capacity, checkInDate]);

    const totalNights = useMemo(() => {
        const startDate = new Date(checkInDate);
        const endDate = new Date(checkOutDate);
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || endDate <= startDate) {
            return 1;
        }
        const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 1;
    }, [checkInDate, checkOutDate]);

    const totalPrice = useMemo(() => pricePerNight * totalNights, [pricePerNight, totalNights]);

    const handleImageEditClick = (index: number) => {
        setEditingImageIndex(index);
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || editingImageIndex === null) return;
    
        // Capture the index being edited because the state will be reset before the async reader finishes.
        const indexToEdit = editingImageIndex;
    
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            
            // Propagate the change up to the parent to update the central state and Firebase.
            onRoomImageChange(room.id, indexToEdit, base64String);
            
            // Set the newly uploaded image as the currently selected main image for a better UX.
            setSelectedImageIndex(indexToEdit);
        };
        reader.readAsDataURL(file);
        
        // Reset state immediately
        setEditingImageIndex(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    return (
        <>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/png, image/jpeg, image/gif, image/webp"
                style={{ display: 'none' }}
                aria-hidden="true"
            />
            <div className="bg-gray-50 min-h-screen">
                <div className="container mx-auto px-4 py-8">
                    <button onClick={onBack} className="flex items-center gap-2 text-primary font-semibold mb-6 hover:underline">
                        <BackIcon className="w-5 h-5" />
                        Back to {previousView === 'list' ? 'Search Results' : 'All Rooms'}
                    </button>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                        {/* Image Gallery */}
                        <div className="lg:col-span-3">
                            <div className="relative rounded-lg overflow-hidden shadow-lg group">
                                <ImageWithLoader src={room.imageUrls[selectedImageIndex]} className="w-full h-96" />
                                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <button onClick={() => handleImageEditClick(selectedImageIndex)} className="p-3 bg-white/80 rounded-full text-gray-800 hover:bg-white">
                                        <PencilIcon className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2 mt-2">
                                {room.imageUrls.map((url, index) => (
                                    <div key={index} className="relative rounded-md overflow-hidden group cursor-pointer" onClick={() => setSelectedImageIndex(index)}>
                                        <ImageWithLoader src={url} className={`w-full h-24 transition-opacity duration-300 ${selectedImageIndex === index ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`} />
                                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <button onClick={(e) => { e.stopPropagation(); handleImageEditClick(index); }} className="p-2 bg-white/80 rounded-full text-gray-800 hover:bg-white">
                                                <PencilIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                         {selectedImageIndex === index && <div className="absolute inset-0 border-2 border-primary rounded-md"></div>}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Room Details */}
                        <div className="lg:col-span-2">
                            <div className="bg-white p-6 rounded-lg shadow-md h-full flex flex-col">
                                <div className="flex items-center gap-2">
                                    <h1 className="text-3xl font-bold text-gray-800">{room.name}</h1>
                                    <div className="relative" onMouseEnter={() => setIsInfoVisible(true)} onMouseLeave={() => setIsInfoVisible(false)}>
                                        <InformationCircleIcon className="w-6 h-6 text-gray-400 cursor-pointer" />
                                        {isInfoVisible && (
                                            <div className="absolute top-full mt-2 w-64 sm:w-72 p-4 bg-gray-800 text-white text-sm rounded-lg shadow-lg z-10 right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2">
                                                <h4 className="font-bold mb-1">Cancellation</h4>
                                                <p className="mb-3">This booking cannot be modified, and no refund will be given if you cancel it. If you fail to check in, a penalty equivalent to the cancellation fee will be charged.</p>
                                                <h4 className="font-bold mb-1">Confirmation</h4>
                                                <p>Bookings are usually confirmed by the hotel within 3 hours. You may cancel your booking any time for free before confirmation. If your booking cannot be confirmed, a full refund will be provided.</p>
                                                <div className="absolute bottom-full w-0 h-0 border-x-8 border-x-transparent border-b-8 border-b-gray-800 right-4 sm:right-auto sm:left-1/2 sm:-translate-x-1/2"></div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 mt-2 text-gray-600">
                                    <UsersIcon className="w-5 h-5 text-primary" />
                                    <span>Up to {room.capacity} guests</span>
                                </div>
                                <p className="mt-4 text-gray-600 flex-grow">{room.description}</p>
                                <div className="my-6">
                                    <h3 className="font-semibold text-lg mb-3">Amenities</h3>
                                    <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                                        {room.amenities.map(amenity => <AmenityItem key={amenity}>{amenity}</AmenityItem>)}
                                    </div>
                                </div>
                                <div className="mt-auto border-t pt-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <div>
                                            <p className="text-sm text-gray-600">Price per night</p>
                                            <p className="text-2xl font-bold text-gray-800">₱{pricePerNight.toLocaleString()}</p>
                                        </div>
                                        {searchCriteria && (
                                            <div className="text-right">
                                                <p className="text-sm text-gray-600">Total for {totalNights} night{totalNights > 1 ? 's' : ''}</p>
                                                <p className="text-2xl font-bold text-primary">₱{totalPrice.toLocaleString()}</p>
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => setIsBookingModalOpen(true)}
                                        disabled={!isRoomAvailable}
                                        className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-4 rounded-md transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                                    >
                                        {isRoomAvailable ? 'Book Now' : 'Not Available'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {isBookingModalOpen && (
                <BookingModal
                    room={room}
                    onClose={() => setIsBookingModalOpen(false)}
                    onBookingConfirmed={onBookingConfirmed}
                    userName={userName}
                    checkInDate={checkInDate}
                    checkOutDate={checkOutDate}
                />
            )}
        </>
    );
};

export default HotelDetailPage;