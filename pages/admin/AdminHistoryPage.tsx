import React, { useMemo } from 'react';
import type { BookingActivity } from '../../types';
import { BriefcaseIcon, ClockIcon } from '../../components/icons';

interface AdminHistoryPageProps {
    bookings: BookingActivity[];
}

const AdminHistoryPage: React.FC<AdminHistoryPageProps> = ({ bookings }) => {
    const sortedBookings = useMemo(() =>
        [...bookings].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
        [bookings]
    );

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Booking History</h1>

            <div className="bg-white rounded-lg shadow-md">
                <div className="p-4 bg-gray-50 border-b">
                    <h2 className="text-lg font-semibold text-gray-700">All Booking-Related Activities</h2>
                    <p className="text-sm text-gray-500">A real-time log of all booking requests, confirmations, and cancellations.</p>
                </div>

                {sortedBookings.length > 0 ? (
                    <ul className="divide-y divide-gray-200">
                        {sortedBookings.map(activity => (
                            <li key={activity.id} className="p-4 hover:bg-gray-50">
                                <div className="flex items-start gap-4">
                                    <div className="bg-primary/10 p-3 rounded-full flex-shrink-0 mt-1">
                                        <BriefcaseIcon className="w-5 h-5 text-primary" />
                                    </div>
                                    <div className="flex-grow">
                                        <p className="text-gray-800 text-sm">{activity.description}</p>
                                        <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-1.5">
                                            <ClockIcon className="w-3 h-3" />
                                            {activity.timestamp ? activity.timestamp.toLocaleString() : 'Date not available'}
                                        </p>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="text-center p-12">
                        <BriefcaseIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-gray-700">No Booking History</h2>
                        <p className="text-gray-500 mt-2">New booking activities will appear here in real-time.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminHistoryPage;
