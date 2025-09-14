import React, { useState, useRef, useEffect } from 'react';
import type { SearchCriteria, Destination } from '../types';
import SearchBar from '../components/search/SearchBar';
import { PencilIcon, QuoteIcon, CheckCircleIcon, MapPinIcon, HomeIcon } from '../components/icons';
import ImageWithLoader from '../components/shared/ImageWithLoader';
import StarRating from '../components/shared/StarRating';
import { TESTIMONIALS } from '../constants';

interface HomePageProps {
    onSearch: (criteria: SearchCriteria) => void;
    destinations: Destination[];
    onDestinationImageChange: (index: number, newImageUrl: string) => void;
    heroImageUrl: string;
    onHeroImageChange: (newImageUrl: string) => void;
    roomOptions: { id: string; name: string; capacity: number }[];
    isLoading: boolean;
    birrellsLogoUrl: string;
    onBirrellsLogoChange: (newImageUrl: string) => void;
    onBookNowClick: () => void;
}

const DestinationCardSkeleton: React.FC = () => (
    <div className="relative rounded-lg overflow-hidden bg-white shadow-lg">
        <div className="w-full h-72 bg-gray-200 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 p-4 w-full">
            <div className="h-6 w-3/4 bg-gray-300 rounded animate-pulse mb-2"></div>
            <div className="h-4 w-1/2 bg-gray-300 rounded animate-pulse"></div>
        </div>
    </div>
);

interface BirrellsLogoProps {
    birrellsLogoUrl: string;
    onBirrellsLogoChange: (newImageUrl: string) => void;
}

const BirrellsLogo: React.FC<BirrellsLogoProps> = ({ birrellsLogoUrl, onBirrellsLogoChange }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleLogoClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                onBirrellsLogoChange(base64String);
            };
            reader.readAsDataURL(file);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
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
            <div 
                className="bg-white/90 backdrop-blur-sm p-3 rounded-lg text-center shadow-lg border group cursor-pointer"
                onClick={handleLogoClick}
                title="Click to change logo"
            >
                <div className="mx-auto bg-orange-400/90 w-16 h-16 rounded-full flex items-center justify-center shadow-inner relative overflow-hidden">
                    {birrellsLogoUrl ? (
                        <ImageWithLoader src={birrellsLogoUrl} className="w-full h-full" />
                    ) : null}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center transition-opacity">
                        <PencilIcon className="h-6 w-6 text-white opacity-0 group-hover:opacity-100" />
                    </div>
                </div>
                <p className="mt-2 font-bold text-xl text-primary tracking-tight">The Birrells</p>
                <p className="text-sm font-semibold text-gray-700">BORACAY</p>
                <p className="text-xs text-gray-500 mt-1">by Cassy</p>
            </div>
        </>
    );
};

interface OffersSectionProps {
    birrellsLogoUrl: string;
    onBirrellsLogoChange: (newImageUrl: string) => void;
    onBookNowClick: () => void;
}

const OffersSection: React.FC<OffersSectionProps> = ({ birrellsLogoUrl, onBirrellsLogoChange, onBookNowClick }) => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            { root: null, rootMargin: '0px', threshold: 0.1 }
        );

        const currentRef = sectionRef.current;
        if (currentRef) observer.observe(currentRef);
        return () => { if (currentRef) observer.unobserve(currentRef); };
    }, []);

    const amenities = [
        "Fully Air-Conditioned Rooms",
        "Private Bathroom with Hot & Cold Shower",
        "Free High-Speed WiFi (Up to 300 Mbps)",
        "Daily Housekeeping (Upon Request)",
        "In-Room Mini Fridge",
        "Complimentary Drinking Water",
        "Fresh Towels & Basic Toiletries",
        "Friendly & Accommodating Staff",
    ];

    return (
        <div ref={sectionRef} className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="container mx-auto px-4 py-16">
                <div className="mb-12">
                     <h2 className="text-3xl font-bold text-gray-800">Time to Travel</h2>
                     <p className="text-lg text-gray-600 mt-2">Get Ready For a New Adventure with this Special Offer.</p>
                </div>
                
                <div 
                    className="relative rounded-2xl shadow-xl overflow-hidden min-h-[600px] lg:min-h-[700px] bg-cover bg-center flex flex-col justify-between gap-8 p-4 md:p-6 lg:p-8" 
                    style={{backgroundImage: "url('https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=1974&auto=format&fit=crop')"}}
                >
                    <div className="absolute inset-0 bg-black/20"></div>

                    <div className="relative flex justify-between items-start">
                        <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-2xl shadow-lg max-w-sm">
                            <h3 className="text-3xl sm:text-4xl font-bold text-gray-500 tracking-tight">TIME TO</h3>
                            <h3 className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-primary tracking-tighter leading-tight -mt-1 sm:-mt-2">TRAVEL</h3>
                            <p className="mt-4 text-lg sm:text-xl text-gray-600">Get Ready For a New Adventure</p>
                        </div>
                        <div className="hidden sm:block">
                            <BirrellsLogo birrellsLogoUrl={birrellsLogoUrl} onBirrellsLogoChange={onBirrellsLogoChange} />
                        </div>
                    </div>
                    
                    <div className="relative">
                        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg p-6 md:p-8 flex flex-col lg:flex-row gap-6 md:gap-8 items-stretch">
                            
                            <div className="lg:w-3/5">
                                <h4 className="text-2xl font-bold text-gray-800 mb-6 text-center lg:text-left">Comfort & Convenience Included</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                                    {amenities.map(amenity => (
                                        <div key={amenity} className="flex items-center gap-3">
                                            <div className="bg-primary/10 p-2 rounded-full">
                                                <CheckCircleIcon className="w-5 h-5 text-primary" />
                                            </div>
                                            <span className="text-gray-700 font-medium text-sm">{amenity}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-8 border-t pt-6">
                                    <div className="flex items-start gap-3">
                                        <div className="bg-primary/10 p-2 rounded-full mt-1">
                                            <MapPinIcon className="w-5 h-5 text-primary flex-shrink-0" />
                                        </div>
                                        <div>
                                            <h5 className="font-semibold text-gray-800">Prime Location</h5>
                                            <a 
                                                href="https://www.google.com/maps/place/Boracay" 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="group inline-flex items-center gap-1.5 text-gray-600 text-sm hover:text-primary transition-colors cursor-pointer"
                                                title="View on Google Maps"
                                            >
                                                <span className="group-hover:underline">Station 2, Zone 7, Sitio Mangyayad, Balabag, Boracay (Just in front of D'Talipapa)</span>
                                                <MapPinIcon className="w-4 h-4 text-gray-400 group-hover:text-primary transition-colors flex-shrink-0" />
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="lg:w-2/5 bg-primary-dark text-white rounded-xl p-6 text-center flex flex-col items-center justify-center">
                                <h4 className="text-2xl font-bold leading-tight">BOOK TODAY & LOCK IN YOUR DISCOUNT!</h4>
                                <button onClick={onBookNowClick} className="mt-4 bg-white text-primary font-bold py-3 px-8 rounded-lg text-lg shadow-md hover:bg-gray-100 transition-colors">BOOK NOW!</button>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

const TestimonialsSection: React.FC = () => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            {
                root: null,
                rootMargin: '0px',
                threshold: 0.1,
            }
        );

        const currentRef = sectionRef.current;
        if (currentRef) {
            observer.observe(currentRef);
        }

        return () => {
            if (currentRef) {
                observer.unobserve(currentRef);
            }
        };
    }, []);

    return (
        <div ref={sectionRef} className={`bg-gray-50 transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="container mx-auto px-4 py-20">
                <div className="mb-12">
                    <h2 className="text-3xl font-bold text-gray-800">What Our Guests Say</h2>
                    <p className="text-lg text-gray-600 mt-2">Real stories from our valued customers who've experienced the best of our hospitality.</p>
                </div>
                <div className="flex gap-8 overflow-x-auto pb-8 -mx-4 px-4 scrollbar-hide">
                    {TESTIMONIALS.map((testimonial) => (
                        <div key={testimonial.id} className="flex-shrink-0 w-80 md:w-96 bg-white rounded-lg shadow-lg p-8 text-left transform transition-transform duration-300 hover:-translate-y-2 flex flex-col">
                            <QuoteIcon className="w-10 h-10 text-primary/20 mb-4" />
                            <p className="text-gray-600 italic flex-grow mb-6">"{testimonial.text}"</p>
                            <div className="flex items-center gap-4 mt-auto border-t pt-6">
                                <ImageWithLoader src={testimonial.avatar} className="w-14 h-14 rounded-full" />
                                <div>
                                    <p className="font-bold text-gray-800">{testimonial.name}</p>
                                    <p className="text-sm text-gray-500">{testimonial.location}</p>
                                    <div className="mt-1">
                                        <StarRating rating={testimonial.rating} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};


const HomePage: React.FC<HomePageProps> = ({ onSearch, destinations, onDestinationImageChange, heroImageUrl, onHeroImageChange, roomOptions, isLoading, birrellsLogoUrl, onBirrellsLogoChange, onBookNowClick }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [editingTarget, setEditingTarget] = useState<'destination' | 'hero' | null>(null);
    const destinationsRef = useRef<HTMLDivElement>(null);
    const [destinationsVisible, setDestinationsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setDestinationsVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            {
                root: null,
                rootMargin: '0px',
                threshold: 0.1,
            }
        );

        const currentRef = destinationsRef.current;
        if (currentRef) {
            observer.observe(currentRef);
        }

        return () => {
            if (currentRef) {
                observer.unobserve(currentRef);
            }
        };
    }, []);

    const handleDestinationCardClick = (index: number) => {
        setEditingIndex(index);
        setEditingTarget('destination');
        fileInputRef.current?.click();
    };

    const handleHeroEditClick = () => {
        setEditingTarget('hero');
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !editingTarget) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            
            if (editingTarget === 'destination' && editingIndex !== null) {
                onDestinationImageChange(editingIndex, base64String);
            } else if (editingTarget === 'hero') {
                onHeroImageChange(base64String);
            }

            // Reset state
            setEditingIndex(null);
            setEditingTarget(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        };
        reader.readAsDataURL(file);
    };


    return (
        <div>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/png, image/jpeg, image/gif, image/webp"
                style={{ display: 'none' }}
                aria-hidden="true"
            />
            <div className="relative h-96 group">
                <ImageWithLoader
                    src={heroImageUrl}
                    className="absolute inset-0 w-full h-full"
                />
                <div className="absolute inset-0 bg-black bg-opacity-40 flex flex-col items-center justify-center text-white text-center p-4">
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Find Your Perfect Stay</h1>
                    <p className="mt-4 text-lg max-w-2xl">Search and book from our exclusive collection of rooms.</p>
                </div>
                 <button 
                    onClick={handleHeroEditClick}
                    className="absolute top-4 right-4 bg-black/50 p-2 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    title="Change background image"
                    aria-label="Change background image"
                >
                    <PencilIcon className="h-5 w-5" />
                </button>
            </div>

            <div className="relative px-4 -mt-24 z-10">
                <div className="max-w-5xl mx-auto">
                    <SearchBar onSearch={onSearch} roomOptions={roomOptions} />
                </div>
            </div>

            <OffersSection birrellsLogoUrl={birrellsLogoUrl} onBirrellsLogoChange={onBirrellsLogoChange} onBookNowClick={onBookNowClick} />

            <div ref={destinationsRef} className={`transition-all duration-1000 ease-out ${destinationsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                <div className="container mx-auto px-4 py-16">
                    <div className="mb-12">
                        <h2 className="text-3xl font-bold text-gray-800">Trending Destinations</h2>
                        <p className="text-lg text-gray-600 mt-2">Explore beautiful places, curated for your next adventure.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                        {isLoading ? (
                            Array.from({ length: 5 }).map((_, index) => <DestinationCardSkeleton key={index} />)
                        ) : (
                            destinations.map((dest, index) => (
                                <div 
                                    key={dest.name} 
                                    className="relative rounded-lg overflow-hidden shadow-lg group transform hover:-translate-y-2 transition-transform duration-300 cursor-pointer"
                                    onClick={() => handleDestinationCardClick(index)}
                                    title="Click to change image"
                                >
                                    <ImageWithLoader src={dest.image} className="w-full h-72" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent group-hover:bg-black/40 transition-colors"></div>
                                     <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <PencilIcon className="h-8 w-8 text-white" />
                                    </div>
                                    <div className="absolute bottom-0 left-0 p-4">
                                        <h3 className="text-white text-xl font-bold">{dest.name.split(',')[0]}</h3>
                                        {dest.name.split(',')[1] && <p className="text-white text-sm">{dest.name.split(',')[1]}</p>}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
            <TestimonialsSection />
        </div>
    );
};

export default HomePage;