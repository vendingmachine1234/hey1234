import React, { useMemo, useState } from 'react';
import type { BookingActivity } from '../../types';

interface AnalyticsChartProps {
    bookings: BookingActivity[];
    timeframe: 'weekly' | 'monthly' | 'yearly';
}

interface ChartDataPoint {
    label: string;
    fullDate: string;
    count: number;
}


const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ bookings, timeframe }) => {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    const chartData = useMemo((): ChartDataPoint[] => {
        const now = new Date();
        const confirmedBookings = bookings.filter(b => 
            (b.details.status === 'confirmed' || b.details.status === 'reserved')
        );

        if (timeframe === 'weekly') {
            const data: ChartDataPoint[] = [];
            for (let i = 6; i >= 0; i--) {
                const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
                const dayStr = date.toISOString().split('T')[0];
                const count = confirmedBookings.filter(b => new Date(b.timestamp).toISOString().split('T')[0] === dayStr).length;
                data.push({ 
                    label: date.toLocaleDateString(undefined, { weekday: 'short' }),
                    fullDate: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                    count 
                });
            }
            return data;
        }

        if (timeframe === 'monthly') {
            const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
            const data: ChartDataPoint[] = [];
            for (let i = 1; i <= daysInMonth; i++) {
                 const date = new Date(now.getFullYear(), now.getMonth(), i);
                 if (date > now) continue; // Only show up to today
                 
                 const dayStr = date.toISOString().split('T')[0];
                 const count = confirmedBookings.filter(b => new Date(b.timestamp).toISOString().split('T')[0] === dayStr).length;
                 data.push({ 
                    label: String(i),
                    fullDate: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                    count 
                });
            }
            return data;
        }

        if (timeframe === 'yearly') {
            const data: ChartDataPoint[] = [];
            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            for (let i = 0; i <= now.getMonth(); i++) {
                const count = confirmedBookings.filter(b => {
                    const bookingDate = new Date(b.timestamp);
                    return bookingDate.getFullYear() === now.getFullYear() && bookingDate.getMonth() === i;
                }).length;
                data.push({
                    label: monthNames[i],
                    fullDate: monthNames[i] + ` ${now.getFullYear()}`,
                    count
                });
            }
            return data;
        }
        
        return [];
    }, [bookings, timeframe]);
    
    const maxValue = useMemo(() => {
        const maxCount = chartData.length > 0 ? Math.max(...chartData.map(d => d.count)) : 0;
        return Math.max(5, Math.ceil(maxCount / 5) * 5);
    }, [chartData]);
    
    const chartWidth = 500;
    const chartHeight = 200;
    const padding = { top: 20, right: 20, bottom: 30, left: 30 };
    const plotWidth = chartWidth - padding.left - padding.right;
    const plotHeight = chartHeight - padding.top - padding.bottom;
    
    const getX = (index: number) => {
        if (chartData.length === 1) return padding.left + plotWidth / 2;
        return padding.left + (index / (chartData.length - 1)) * plotWidth;
    }
    const getY = (value: number) => padding.top + plotHeight - (value / maxValue) * plotHeight;
    
    const linePath = useMemo(() => {
        if (chartData.length < 2) return '';
        let path = `M ${getX(0)} ${getY(chartData[0].count)}`;
        for (let i = 1; i < chartData.length; i++) {
            const x1 = getX(i-1);
            const y1 = getY(chartData[i-1].count);
            const x2 = getX(i);
            const y2 = getY(chartData[i].count);
            const controlPointX1 = x1 + (x2 - x1) / 2;
            path += ` C ${controlPointX1},${y1} ${controlPointX1},${y2} ${x2},${y2}`;
        }
        return path;
    }, [chartData, maxValue]);

    const areaPath = useMemo(() => {
        if (chartData.length < 1) return '';
        const bottomY = padding.top + plotHeight;
        if (chartData.length === 1) {
            const x = getX(0);
            return `M ${x - plotWidth/chartData.length/2} ${bottomY} L ${x - plotWidth/chartData.length/2} ${getY(chartData[0].count)} L ${x + plotWidth/chartData.length/2} ${getY(chartData[0].count)} L ${x + plotWidth/chartData.length/2} ${bottomY} Z`;
        }
        return `${linePath} L ${getX(chartData.length - 1)} ${bottomY} L ${getX(0)} ${bottomY} Z`;
    }, [linePath, chartData]);
    
    if (chartData.length === 0 || chartData.every(d => d.count === 0)) {
        return (
            <div className="h-80 w-full flex items-center justify-center text-center">
                <div>
                    <h3 className="text-lg font-semibold text-gray-700">No Booking Data Available</h3>
                    <p className="text-gray-500 mt-1">There are no confirmed bookings for the selected period.</p>
                </div>
            </div>
        );
    }

    const renderTooltip = () => {
        if (hoveredIndex === null) return null;
        const point = chartData[hoveredIndex];
        const x = getX(hoveredIndex);
        const y = getY(point.count);
        
        return (
             <g className="pointer-events-none transition-opacity" transform={`translate(${x}, ${y})`}>
                 <g transform={`translate(-50, -60)`}>
                    <rect x="0" y="0" width="100" height="45" rx="4" fill="white" className="shadow-lg" stroke="#E5E7EB"/>
                    <text x="50" y="20" textAnchor="middle" fontSize="12" fill="#6B7280">{point.fullDate}</text>
                    <text x="50" y="38" textAnchor="middle" fontSize="14" fill="#111827" fontWeight="bold">
                        {point.count} Booking{point.count !== 1 ? 's' : ''}
                    </text>
                 </g>
             </g>
        )
    }
    
    return (
        <div className="h-80 w-full relative -ml-4" onMouseLeave={() => setHoveredIndex(null)}>
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} width="100%" height="100%">
                <defs>
                    <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8D6E63" stopOpacity={0.4}/>
                        <stop offset="100%" stopColor="#8D6E63" stopOpacity={0}/>
                    </linearGradient>
                </defs>

                {Array.from({ length: 5 }).map((_, i) => {
                    const y = padding.top + (i / 4) * plotHeight;
                    const value = maxValue * (1 - i / 4);
                    return (
                        <g key={i} className="text-gray-400 text-xs">
                            <line
                                x1={padding.left}
                                y1={y}
                                x2={chartWidth - padding.right}
                                y2={y}
                                stroke="currentColor"
                                strokeWidth="0.5"
                                strokeDasharray={i === 4 ? "0" : "2,3"}
                            />
                             <text x={padding.left - 5} y={y} dy="0.3em" textAnchor="end">{Math.round(value)}</text>
                        </g>
                    )
                })}

                <g className="text-gray-500 text-xs">
                    {chartData.map((d, i) => {
                         const shouldShowLabel = chartData.length <= 15 || i % Math.ceil(chartData.length / 10) === 0;
                         if (!shouldShowLabel) return null;
                         return (
                            <text key={i} x={getX(i)} y={chartHeight - padding.bottom + 15} textAnchor="middle">
                                {d.label}
                            </text>
                         )
                    })}
                </g>
                
                <path d={areaPath} fill="url(#areaGradient)" />
                <path d={linePath} fill="none" stroke="#6D4C41" strokeWidth="2" />
                
                <g>
                    {chartData.map((d, i) => (
                        <g key={i} transform={`translate(${getX(i)}, ${getY(d.count)})`} onMouseEnter={() => setHoveredIndex(i)}>
                            <circle r="8" fill="#6D4C41" fillOpacity="0" cursor="pointer" />
                            <circle
                                r={hoveredIndex === i ? 5 : 3}
                                fill="white"
                                stroke="#6D4C41"
                                strokeWidth="2"
                                className="transition-all duration-200"
                            />
                        </g>
                    ))}
                </g>

                {renderTooltip()}
            </svg>
        </div>
    );
};

export default AnalyticsChart;
