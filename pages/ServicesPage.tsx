import React from 'react';
import { SearchIcon, CheckCircleIcon, BriefcaseIcon, ChatBubbleLeftEllipsisIcon, PencilIcon, ChartBarIcon } from '../components/icons';

interface ServicesPageProps {
    onNavigateHome: () => void;
}

const services = [
    {
        icon: <CheckCircleIcon className="w-10 h-10 text-primary" />,
        title: 'Real-Time Availability',
        description: 'Never miss out. Our system checks room availability live, preventing double bookings and ensuring the room you see is the room you can get.'
    },
    {
        icon: <SearchIcon className="w-10 h-10 text-primary" />,
        title: 'Advanced Room Filtering',
        description: 'Find your perfect stay with ease. Filter rooms by price, amenities, and ratings to instantly narrow down your options and discover your ideal match.'
    },
    {
        icon: <BriefcaseIcon className="w-10 h-10 text-primary" />,
        title: 'Personal Booking Dashboard',
        description: 'Create a secure account to manage your reservations. View your booking history, check confirmation statuses, and manage requests all in one place.'
    },
    {
        icon: <ChatBubbleLeftEllipsisIcon className="w-10 h-10 text-primary" />,
        title: 'Direct Admin Live Chat',
        description: 'Have a question? Our support team is just a click away. Use our integrated live chat to get instant assistance directly from our administrators.'
    },
    {
        icon: <PencilIcon className="w-10 h-10 text-primary" />,
        title: 'Dynamic Content Management',
        description: 'Our platform allows administrators to update key visuals like logos and photos directly, ensuring the content you see is always fresh and current.'
    },
    {
        icon: <ChartBarIcon className="w-10 h-10 text-primary" />,
        title: 'Real-Time Admin Panel',
        description: 'A powerful backend allows our staff to manage bookings, users, and conversations efficiently, providing you with faster confirmations and better service.'
    }
];

const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigateHome }) => {
    return (
        <div className="bg-white">
            <div className="container mx-auto px-4 py-20">
                <div className="text-center mb-16 max-w-3xl mx-auto">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">Services That Redefine Your Stay</h1>
                    <p className="text-lg md:text-xl text-gray-600">
                        We leverage real-time technology to provide a booking experience that is seamless, transparent, and built around you.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {services.map((service, index) => (
                        <div key={index} className="relative group bg-gray-50 p-8 rounded-2xl shadow-sm overflow-hidden transform transition-all duration-300 hover:-translate-y-2 hover:shadow-xl border border-gray-100">
                           <div aria-hidden="true" className="absolute top-0 right-0 -mt-20 -mr-20 text-primary/5 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                                {React.cloneElement(service.icon, { className: 'w-48 h-48' })}
                           </div>
                           <div className="relative z-10 flex flex-col h-full">
                                <div className="bg-primary/10 text-primary inline-block p-4 rounded-xl mb-6">
                                    {service.icon}
                                </div>
                                <h3 className="text-2xl font-bold text-gray-800 mb-3">{service.title}</h3>
                                <p className="text-gray-600 leading-relaxed flex-grow">{service.description}</p>
                           </div>
                        </div>
                    ))}
                </div>
                
                <div className="text-center mt-20">
                     <button onClick={onNavigateHome} className="bg-primary text-white font-bold py-4 px-10 rounded-lg hover:bg-primary-dark transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-primary/40 text-lg">
                        Find Your Perfect Stay
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ServicesPage;