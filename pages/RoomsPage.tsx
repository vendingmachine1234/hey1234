import React, { useState, useMemo, useRef } from 'react';
import type { RoomInfo } from '../types';
import { getSeasonalPrice } from '../constants';
import { UsersIcon, StarIcon as SolidStarIcon, SearchIcon, XMarkIcon, ChevronDownIcon, MapPinIcon, CheckCircleIcon, InformationCircleIcon, PencilIcon } from '../components/icons';
import StarRating from '../components/shared/StarRating';
import ImageWithLoader from '../components/shared/ImageWithLoader';

interface RoomsPageProps {
    rooms: RoomInfo[];
    onSelectRoom: (room: RoomInfo) => void;
    onRoomImageChange: (roomId: string, imageIndex: number, newImageUrl: string) => void;
    allAmenities: { name: string }[];
    isLoading: boolean;
    mapImageUrl: string;
    onMapImageChange: (newImageUrl: string) => void;
}

interface Filters {
    searchTerm: string;
    maxPrice: number;
    starRating: number;
    amenities: string[];
}

const getReviewLabel = (score: number) => {
    if (score >= 9.5) return 'Exceptional';
    if (score >= 9.0) return 'Superb';
    if (score >= 8.5) return 'Very Good';
    if (score >= 8.0) return 'Good';
    return 'Pleasant';
};

const MapPlaceholder: React.FC<{ mapImageUrl: string; onMapImageChange: (newImageUrl: string) => void; }> = ({ mapImageUrl, onMapImageChange }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleEditClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                onMapImageChange(base64String);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleViewMapClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        window.open('https://www.google.com/maps/place/Boracay', '_blank');
    };

    return (
        <div className="bg-gray-300 rounded-lg shadow-md h-64 w-full relative group">
             <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/png, image/jpeg, image/gif, image/webp"
                style={{ display: 'none' }}
                aria-hidden="true"
            />
            <ImageWithLoader src={mapImageUrl} className="w-full h-full rounded-lg" />
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg">
                <div className="flex flex-col sm:flex-row gap-4">
                    <button 
                        onClick={handleViewMapClick}
                        className="flex items-center gap-2 bg-white text-gray-800 font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-gray-100 transition-colors"
                        title="View live map of Boracay"
                    >
                        <MapPinIcon className="w-5 h-5 text-primary" />
                        View Live Map
                    </button>
                    <button 
                        onClick={handleEditClick}
                        className="flex items-center gap-2 bg-white/80 text-gray-800 font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-white transition-colors"
                        title="Change map image"
                    >
                         <PencilIcon className="w-5 h-5" />
                        Change Image
                    </button>
                </div>
            </div>
        </div>
    );
};


const RoomCard: React.FC<{ room: RoomInfo; onSelect: () => void; onImageChange: (newImageUrl: string) => void; }> = ({ room, onSelect, onImageChange }) => {
    const price = getSeasonalPrice(new Date().toISOString(), room.capacity);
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
            onImageChange(base64String);
        };
        reader.readAsDataURL(file);
    };
    
    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden group transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col">
             <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/png, image/jpeg, image/gif, image/webp"
                style={{ display: 'none' }}
                aria-hidden="true"
            />
            <div className="relative overflow-hidden h-56">
                <ImageWithLoader src={room.imageUrls[0]} className="w-full h-full transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                        onClick={handleEditClick}
                        className="p-3 bg-white/80 rounded-full text-gray-800 hover:bg-white"
                        aria-label="Change room image"
                    >
                        <PencilIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="absolute top-4 left-4 bg-black/50 text-white text-xs font-bold py-1 px-3 rounded-full backdrop-blur-sm">{room.shortName}</div>
            </div>
            <div className="p-5 flex flex-col flex-grow">
                <StarRating rating={room.starRating} />
                
                <div className="mt-3 space-y-1">
                    {room.amenities.slice(0, 4).map(amenity => (
                        <div key={amenity} className="flex items-center gap-2">
                            <CheckCircleIcon className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span className="text-sm text-gray-600 truncate" title={amenity}>{amenity}</span>
                        </div>
                    ))}
                </div>

                <h3 className="text-xl font-bold text-gray-800 mt-3">{room.name}</h3>

                <div className="flex items-center gap-2 text-sm text-gray-600 mt-3">
                    <div className="bg-primary text-white font-bold text-xs w-8 h-8 flex items-center justify-center rounded-md">{room.reviewScore.toFixed(1)}</div>
                    <p><span className="font-semibold">{getReviewLabel(room.reviewScore)}</span> &middot; {room.reviewCount} reviews</p>
                </div>
                
                <p className="text-gray-600 mt-4 text-sm line-clamp-2 flex-grow">{room.description}</p>
                
                <div className="mt-5 flex justify-between items-center">
                    <p className="text-xl font-bold text-gray-800">₱{price.toLocaleString()}<span className="text-sm font-normal text-gray-600">/night</span></p>
                    <button 
                        onClick={onSelect}
                        className="bg-primary text-white font-semibold py-2 px-4 rounded-md hover:bg-primary-dark transition-colors text-sm"
                    >
                        View Details
                    </button>
                </div>
            </div>
        </div>
    );
}

const RoomCardSkeleton: React.FC = () => (
    <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse flex flex-col">
        <div className="h-56 bg-gray-200"></div>
        <div className="p-5 flex flex-col flex-grow space-y-4">
            <div className="h-5 w-24 bg-gray-200 rounded"></div>
            <div className="space-y-2">
                <div className="h-4 w-3/4 bg-gray-200 rounded"></div>
                <div className="h-4 w-1/2 bg-gray-200 rounded"></div>
                <div className="h-4 w-2/3 bg-gray-200 rounded"></div>
            </div>
            <div className="h-6 w-full bg-gray-200 rounded"></div>
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gray-200 rounded-md"></div>
                <div className="h-4 w-28 bg-gray-200 rounded"></div>
            </div>
            <div className="space-y-2 flex-grow">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 w-5/6 bg-gray-200 rounded"></div>
            </div>
            <div className="flex justify-between items-center mt-2">
                <div className="h-7 w-20 bg-gray-200 rounded"></div>
                <div className="h-10 w-28 bg-gray-200 rounded-md"></div>
            </div>
        </div>
    </div>
);


const FilterSidebar: React.FC<{ filters: Filters, onFilterChange: (filters: Partial<Filters>) => void, onReset: () => void, allAmenities: {name: string}[] }> = ({ filters, onFilterChange, onReset, allAmenities }) => {
    
    const handleAmenityChange = (amenityName: string) => {
        const newAmenities = filters.amenities.includes(amenityName)
            ? filters.amenities.filter(a => a !== amenityName)
            : [...filters.amenities, amenityName];
        onFilterChange({ amenities: newAmenities });
    };

    return (
        <aside className="bg-white p-6 rounded-lg shadow-md h-fit sticky top-24">
            <div className="flex justify-between items-center border-b pb-4 mb-4">
                 <h2 className="text-xl font-bold text-gray-800">Filters</h2>
                 <button onClick={onReset} className="text-sm font-semibold text-primary hover:underline">Reset</button>
            </div>
           
            <div className="space-y-6">
                {/* Search */}
                <div>
                    <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Search by name</label>
                    <div className="relative">
                        <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                        <input 
                            type="text" 
                            id="search" 
                            placeholder="e.g. Executive King"
                            value={filters.searchTerm}
                            onChange={(e) => onFilterChange({ searchTerm: e.target.value })}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                </div>

                {/* Price */}
                <div>
                     <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">Max Price</label>
                     <input
                        type="range"
                        min="8000"
                        max="30000"
                        step="500"
                        id="price"
                        value={filters.maxPrice}
                        onChange={(e) => onFilterChange({ maxPrice: Number(e.target.value) })}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="text-right text-sm text-gray-600 mt-1">
                        Up to <span className="font-bold">₱{filters.maxPrice.toLocaleString()}</span>
                    </div>
                </div>

                {/* Star Rating */}
                <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Star Rating</h3>
                    <div className="flex justify-between items-center gap-1">
                        {[1, 2, 3, 4, 5].map(rating => (
                            <button
                                key={rating}
                                onClick={() => onFilterChange({ starRating: filters.starRating === rating ? 0 : rating })}
                                className={`flex-1 flex items-center justify-center gap-1 py-2 border rounded-md text-sm transition-colors ${filters.starRating >= rating ? 'bg-primary text-white border-primary' : 'bg-white hover:bg-gray-100'}`}
                            >
                                {rating} <SolidStarIcon className="w-4 h-4" />
                            </button>
                        ))}
                    </div>
                </div>
                
                {/* Amenities */}
                <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Amenities</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                        {allAmenities.map(amenity => (
                            <label key={amenity.name} className="flex items-center space-x-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={filters.amenities.includes(amenity.name)}
                                    onChange={() => handleAmenityChange(amenity.name)}
                                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                />
                                <span className="text-gray-700 text-sm">{amenity.name}</span>
                            </label>
                        ))}
                    </div>
                </div>

            </div>
        </aside>
    );
};

const RoomsPage: React.FC<RoomsPageProps> = ({ rooms, onSelectRoom, onRoomImageChange, allAmenities, isLoading, mapImageUrl, onMapImageChange }) => {
    const initialFilters: Filters = {
        searchTerm: '',
        maxPrice: 30000,
        starRating: 0,
        amenities: [],
    };

    const [filters, setFilters] = useState<Filters>(initialFilters);
    const [isFilterVisible, setIsFilterVisible] = useState(false);
    const [isInfoVisible, setIsInfoVisible] = useState(false);

    const handleFilterChange = (newFilters: Partial<Filters>) => {
        setFilters(prev => ({ ...prev, ...newFilters }));
    };

    const filteredRooms = useMemo(() => {
        const today = new Date().toISOString();
        return rooms.filter(room => {
            const currentPrice = getSeasonalPrice(today, room.capacity);
            if (filters.searchTerm && !room.name.toLowerCase().includes(filters.searchTerm.toLowerCase())) {
                return false;
            }
            if (currentPrice > filters.maxPrice) {
                return false;
            }
            if (filters.starRating > 0 && room.starRating < filters.starRating) {
                return false;
            }
            if (filters.amenities.length > 0 && !filters.amenities.every(amenity => room.amenities.includes(amenity))) {
                return false;
            }
            return true;
        });
    }, [filters, rooms]);

    return (
        <div className="bg-gray-50">
            <div className="container mx-auto px-4 py-12">
                <div className="md:hidden mb-4">
                    <button
                        onClick={() => setIsFilterVisible(!isFilterVisible)}
                        className="w-full flex justify-between items-center bg-white p-4 rounded-lg shadow-md text-lg font-semibold text-gray-800"
                        aria-expanded={isFilterVisible}
                        aria-controls="filter-sidebar"
                    >
                        <span>{isFilterVisible ? 'Hide Filters' : 'Show Filters'}</span>
                        <ChevronDownIcon className={`w-6 h-6 transition-transform ${isFilterVisible ? 'rotate-180' : ''}`} />
                    </button>
                </div>
                <div className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="w-full md:w-80 lg:w-96 flex-shrink-0 space-y-6">
                        <MapPlaceholder mapImageUrl={mapImageUrl} onMapImageChange={onMapImageChange} />
                        <div id="filter-sidebar" className={`${isFilterVisible ? 'block' : 'hidden'} md:block w-full`}>
                            <FilterSidebar 
                                filters={filters} 
                                onFilterChange={handleFilterChange}
                                onReset={() => setFilters(initialFilters)}
                                allAmenities={allAmenities}
                            />
                        </div>
                    </div>


                    <main className="flex-1 w-full">
                        <div className="mb-6">
                             <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-bold text-gray-800">Our Rooms</h1>
                                <div
                                    className="relative"
                                    onMouseEnter={() => setIsInfoVisible(true)}
                                    onMouseLeave={() => setIsInfoVisible(false)}
                                >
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
                            <p className="text-gray-600">{isLoading ? `Loading rooms...` : `Showing ${filteredRooms.length} of ${rooms.length} rooms`}</p>
                        </div>
                        {isLoading ? (
                            <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6">
                                {Array.from({ length: 6 }).map((_, index) => <RoomCardSkeleton key={index} />)}
                            </div>
                        ) : filteredRooms.length > 0 ? (
                            <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6">
                                {filteredRooms.map(room => (
                                    <RoomCard 
                                        key={room.id} 
                                        room={room} 
                                        onSelect={() => onSelectRoom(room)} 
                                        onImageChange={(newUrl) => onRoomImageChange(room.id, 0, newUrl)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-white rounded-lg shadow-md">
                                <h3 className="text-xl font-semibold">No Rooms Found</h3>
                                <p className="text-gray-500 mt-2">Try adjusting your filters to find the perfect room.</p>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default RoomsPage;