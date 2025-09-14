import React from 'react';
import { ClockIcon, UserCircleIcon, Cog6ToothIcon, BriefcaseIcon } from '../components/icons';
import ImageWithLoader from '../components/shared/ImageWithLoader';

interface AboutPageProps {
    onNavigateHome: () => void;
}

const AboutPage: React.FC<AboutPageProps> = ({ onNavigateHome }) => {

    const pillars = [
        {
            icon: <ClockIcon className="w-10 h-10 text-primary" />,
            title: "Instant & Live",
            description: "From room availability to chat messages, our entire system operates in real-time. What you see is always what you get, instantly."
        },
        {
            icon: <UserCircleIcon className="w-10 h-10 text-primary" />,
            title: "Seamless Experience",
            description: "A clean, intuitive interface, a personal booking dashboard, and powerful search tools are designed to make your journey effortless."
        },
        {
            icon: <Cog6ToothIcon className="w-10 h-10 text-primary" />,
            title: "Empowered Management",
            description: "A robust admin panel ensures our team can manage content, bookings, and user support with maximum efficiency, providing you with better service."
        }
    ];

    return (
        <div className="bg-white text-gray-800">
            {/* Section 1: Hero */}
            <div className="relative text-white text-center py-24 md:py-32 overflow-hidden">
                <div className="absolute inset-0 bg-cover bg-center" style={{backgroundImage: "url('https://images.unsplash.com/photo-1540541338287-41700207dee6?q=80&w=2070&auto=format&fit=crop')"}}></div>
                <div className="absolute inset-0 bg-primary-dark/80 backdrop-blur-sm"></div>
                <div className="relative container mx-auto px-4 animate-fade-in-up">
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter">Crafting the Future of Boracay Travel.</h1>
                    <p className="mt-4 text-lg md:text-xl max-w-3xl mx-auto text-white/90">
                        We're not just another booking platform. We're a dedicated team leveraging cutting-edge, real-time technology to build the most seamless and personalized hotel experience for your perfect island getaway.
                    </p>
                </div>
            </div>

            {/* Section 2: What We've Built (The Core Philosophy) */}
            <div className="py-20 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16 max-w-3xl mx-auto">
                        <h2 className="text-3xl md:text-4xl font-bold">Our Philosophy in Action</h2>
                        <p className="mt-4 text-lg text-gray-600">Our platform is built on three core pillars that ensure an unparalleled user experience from search to stay.</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {pillars.map(pillar => (
                            <div key={pillar.title} className="bg-white p-8 rounded-2xl shadow-sm text-center transform transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl border">
                                <div className="inline-block bg-primary/10 p-4 rounded-full mb-5">
                                    {pillar.icon}
                                </div>
                                <h3 className="text-xl font-bold mb-2">{pillar.title}</h3>
                                <p className="text-gray-600 leading-relaxed">{pillar.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            
            {/* Section 4: Visionary */}
            <div className="py-20">
                 <div className="container mx-auto px-4">
                     <div className="text-center mb-16 max-w-3xl mx-auto">
                        <h2 className="text-3xl md:text-4xl font-bold">The Visionary Behind the Project</h2>
                        <p className="mt-4 text-lg text-gray-600">This platform is the result of a passion for technology and a love for travel, designed to make every stay unforgettable.</p>
                     </div>
                     <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl overflow-hidden md:flex">
                        <div className="md:w-1/3">
                             <ImageWithLoader src={'/image/hero-main.jpg'} className="h-48 w-full md:h-full" />
                        </div>
                        <div className="md:w-2/3 p-8">
                            <h3 className="text-2xl font-bold text-gray-900">Aljune Yatar</h3>
                            <p className="text-primary font-semibold mt-1">Lead Developer & Visionary</p>
                            <p className="mt-4 text-gray-600">
                                "My goal was to eliminate the uncertainty in booking. By using real-time technology, we can provide a transparent and trustworthy platform that lets travelers focus on what truly matters: enjoying their vacation. This project combines my passion for clean code with my love for the beautiful beaches of the Philippines."
                            </p>
                        </div>
                     </div>
                 </div>
            </div>


            {/* Section 5: CTA */}
            <div className="bg-primary/10 py-20">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="text-3xl font-bold text-gray-800 mb-4">Ready to Start Your Journey?</h2>
                    <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">Let us help you find the perfect place for your next adventure in Boracay.</p>
                    <button onClick={onNavigateHome} className="bg-primary text-white font-bold py-4 px-10 rounded-lg hover:bg-primary-dark transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-primary/40 text-lg">
                        <div className="flex items-center gap-2">
                             <BriefcaseIcon className="w-6 h-6" />
                             <span>Book Your Perfect Room</span>
                        </div>
                    </button>
                </div>
            </div>
             <style>{`
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up { animation: fade-in-up 0.8s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default AboutPage;