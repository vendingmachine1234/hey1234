import React, { useMemo, useState } from 'react';
import type { Activity, BookingActivity } from '../../types';
import { ChartBarIcon, CurrencyDollarIcon, UsersIcon as UsersGroupIcon, BriefcaseIcon } from '../../components/icons';
import AnalyticsChart from '../../components/admin/AnalyticsChart';

interface AdminDashboardPageProps {
    activities: Activity[];
    bookings: BookingActivity[];
}

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center gap-4">
        <div className="bg-primary/10 p-4 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
    </div>
);

const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ activities, bookings }) => {
    const [timeframe, setTimeframe] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');

    const { totalBookings, totalRevenue, newUsers } = useMemo(() => {
        const signups = activities.filter(a => a.type === 'signup');
        const confirmedBookings = bookings.filter(b => b.details.status === 'confirmed' || b.details.status === 'reserved');

        const revenue = confirmedBookings.reduce((sum, a) => sum + (a.details.price || 0), 0);
        
        return {
            totalBookings: confirmedBookings.length,
            totalRevenue: revenue,
            newUsers: signups.length
        };
    }, [activities, bookings]);
    
    const formattedRevenue = new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(totalRevenue);

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
                <p className="text-gray-600">Live overview of your hotel booking platform.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard 
                    title="Confirmed Bookings" 
                    value={totalBookings.toString()} 
                    icon={<BriefcaseIcon className="w-8 h-8 text-primary" />} 
                />
                <StatCard 
                    title="Total Revenue" 
                    value={formattedRevenue} 
                    icon={<CurrencyDollarIcon className="w-8 h-8 text-primary" />} 
                />
                <StatCard 
                    title="Total Users" 
                    value={newUsers.toString()}
                    icon={<UsersGroupIcon className="w-8 h-8 text-primary" />} 
                />
            </div>

            <div className="mt-10">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                        <div className="flex items-center gap-2">
                            <ChartBarIcon className="w-6 h-6 text-gray-400" />
                            <h2 className="text-xl font-bold text-gray-800">Booking Trends</h2>
                        </div>
                        <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
                            {(['weekly', 'monthly', 'yearly'] as const).map(tf => (
                                <button
                                    key={tf}
                                    onClick={() => setTimeframe(tf)}
                                    className={`px-3 py-1 rounded-md text-sm font-medium capitalize transition-colors ${
                                        timeframe === tf ? 'bg-white text-primary shadow-sm' : 'text-gray-600 hover:bg-gray-200'
                                    }`}
                                >
                                    {tf}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="relative">
                        <AnalyticsChart bookings={bookings} timeframe={timeframe} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboardPage;