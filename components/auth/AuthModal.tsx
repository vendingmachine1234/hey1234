import React, { useState } from 'react';
import { XMarkIcon } from '../icons';

interface AuthModalProps {
    onLogin: (email: string, password: string) => Promise<void>;
    onSignup: (name: string, email: string, password: string) => Promise<void>;
}

const AuthModal: React.FC<AuthModalProps> = ({ onLogin, onSignup }) => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setIsLoading(true);

        try {
            if (isLoginView) {
                await onLogin(email, password);
                // Parent component will handle unmounting this modal on success
            } else {
                await onSignup(name, email, password);
                setIsLoginView(true);
                setSuccessMessage('Account created successfully! Please sign in.');
                setPassword('');
            }
        } catch (err: any) {
            setError(err.message || "An unexpected error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    const toggleView = () => {
        setIsLoginView(!isLoginView);
        setError(null);
        setSuccessMessage(null);
        setPassword('');
        setEmail('');
        setName('');
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4 font-sans animate-fade-in">
            <div className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-xl shadow-2xl flex overflow-hidden animate-modal-pop-in">
                {/* Image column - hidden on small screens */}
                <div
                    className="hidden md:block w-1/2 bg-cover bg-center"
                    style={{ backgroundImage: "url('https://images.unsplash.com/photo-1596436889106-be35e843f974?q=80&w=2070&auto=format&fit=crop')" }}
                >
                    <div className="w-full h-full bg-primary/60 flex flex-col justify-end p-10 text-white">
                        <h2 className="text-4xl font-bold leading-tight tracking-tight">Your Boracay Adventure Starts Here.</h2>
                        <p className="mt-4 text-lg text-white/90">Discover and book your perfect stay in paradise.</p>
                    </div>
                </div>

                {/* Form column */}
                <div className="w-full md:w-1/2 p-6 sm:p-10 flex flex-col overflow-y-auto">
                    
                    <div className="w-full max-w-sm mx-auto flex flex-col h-full justify-center">
                        <div className="text-center mb-8">
                             <h2 className="text-3xl font-bold text-gray-900 tracking-tight">{isLoginView ? 'Welcome Back!' : 'Create an Account'}</h2>
                            <p className="text-gray-600 mt-2">{isLoginView ? 'Sign in to access your dashboard and bookings.' : 'Join us to start planning your perfect getaway.'}</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && <p className="text-red-600 bg-red-100 p-3 rounded-md text-sm text-center">{error}</p>}
                            {successMessage && <p className="text-green-700 bg-green-100 p-3 rounded-md text-sm text-center">{successMessage}</p>}
                            
                            {!isLoginView && (
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                                    <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-3 px-4 focus:outline-none focus:ring-primary focus:border-primary" />
                                </div>
                            )}
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                                <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-3 px-4 focus:outline-none focus:ring-primary focus:border-primary" />
                            </div>
                            <div>
                                <label htmlFor="password"  className="block text-sm font-medium text-gray-700">Password</label>
                                <input type="password" id="password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-3 px-4 focus:outline-none focus:ring-primary focus:border-primary" />
                            </div>
                            
                            <button 
                                type="submit" 
                                disabled={isLoading}
                                className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-dark transition-colors duration-300 flex justify-center items-center h-[50px] disabled:bg-primary/70 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                ) : (
                                    isLoginView ? 'Sign In' : 'Create Account'
                                )}
                            </button>
                        </form>

                        <div className="mt-6 text-center text-sm">
                            <p className="text-gray-600">
                                {isLoginView ? "Don't have an account?" : "Already have an account?"}
                                <button type="button" onClick={toggleView} className="font-medium text-primary hover:underline ml-1">
                                    {isLoginView ? 'Sign Up' : 'Sign In'}
                                </button>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes modal-pop-in {
                    from {
                        opacity: 0;
                        transform: scale(0.95) translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1) translateY(0);
                    }
                }
                .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
                .animate-modal-pop-in { animation: modal-pop-in 0.3s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default AuthModal;