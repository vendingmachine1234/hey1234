import React, { useRef } from 'react';
import type { RoomInfo } from '../../types';
import { UsersIcon, PencilIcon } from '../icons';
import { getSeasonalPrice } from '../../constants';
import ImageWithLoader from '../shared/ImageWithLoader';

interface RoomResultCardProps {
    room: RoomInfo;
    onSelect: (room: RoomInfo) => void;
    checkInDate: string;
    onRoomImageChange: (roomId: string, imageIndex: number, newImageUrl: string) => void;
}

const AvailabilityBadge: React.FC<{ availability: RoomInfo['availability'] }> = ({ availability }) => {
    const baseClasses = "px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider";
    if (availability === 'available') {
        return <div className={`${baseClasses} bg-green-100 text-green-800`}>Available</div>;
    }
    if (availability === 'few_left') {
        return <div className={`${baseClasses} bg-orange-100 text-orange-800`}>Only a few left</div>;
    }
    return <div className={`${baseClasses} bg-red-100 text-red-800`}>Sold Out</div>;
};

const RoomResultCard: React.FC<RoomResultCardProps> = ({ room, onSelect, checkInDate, onRoomImageChange }) => {
    const price = getSeasonalPrice(checkInDate, room.capacity);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleEditClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            onRoomImageChange(room.id, 0, base64String);
        };
        reader.readAsDataURL(file);
    };


    return (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col md:flex-row transition-shadow duration-300 hover:shadow-xl">
             <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/png, image/jpeg, image/gif, image/webp"
                style={{ display: 'none' }}
                aria-hidden="true"
            />
            <div className="md:w-5/12 h-64 md:h-auto relative group">
                <ImageWithLoader src={room.imageUrls[0]} className="w-full h-full" />
                 <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                        onClick={handleEditClick}
                        className="p-3 bg-white/80 rounded-full text-gray-800 hover:bg-white"
                        aria-label="Change room image"
                    >
                        <PencilIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>
            <div className="p-6 flex flex-col justify-between md:w-7/12">
                <div>
                    <div className="flex justify-between items-start">
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-800">{room.name}</h2>
                        <AvailabilityBadge availability={room.availability} />
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-gray-600">
                        <UsersIcon className="w-5 h-5 text-primary" />
                        <span>Up to {room.capacity} guests</span>
                    </div>
                    
                    <p className="mt-4 text-gray-600 text-base line-clamp-3">{room.description}</p>
                    
                    <div className="mt-4">
                         <h3 className="font-semibold text-sm mb-2 text-gray-700">Key Amenities:</h3>
                         <div className="flex flex-wrap gap-2">
                            {room.amenities.slice(0, 5).map(amenity => (
                                <span key={amenity} className="text-xs bg-gray-200 text-gray-800 px-2 py-1 rounded-full">{amenity}</span>
                            ))}
                        </div>
                    </div>
                </div>
                
                <div className="mt-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                     <div className="text-left">
                        <p className="text-sm text-gray-600">Starting from</p>
                        <p className="text-3xl font-bold text-gray-800">₱{price}<span className="text-base font-normal">/night</span></p>
                     </div>
                     <button 
                        onClick={() => onSelect(room)} 
                        className="relative z-10 w-full sm:w-auto bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-lg transition-colors"
                     >
                        View Details & Book
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RoomResultCard;