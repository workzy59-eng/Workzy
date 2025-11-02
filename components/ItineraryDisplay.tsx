import React, { useState, useEffect } from 'react';
import { Itinerary, DailyPlan, Activity, GroundingSource, Flight, Budget, PackingList, EssentialsGuide, PackingListItem, Hotel, WeatherForecast, SafetyInfo, Expense } from '../types';
import { Icons } from './Icons';

type Tab = 'itinerary' | 'expenses' | 'packing' | 'guide' | 'weather' | 'safety';

// --- Reusable Components ---
const TabButton: React.FC<{label: string, icon: React.ReactNode, isActive: boolean, onClick: () => void}> = ({ label, icon, isActive, onClick}) => (
    <button onClick={onClick} className={`flex-1 flex flex-col sm:flex-row items-center justify-center p-3 sm:p-4 rounded-t-lg border-b-4 transition-all duration-300 pro-button ${isActive ? 'border-accent-primary text-accent-primary' : 'border-transparent text-text-secondary hover:bg-purple-100/50 hover:text-accent-primary'}`}>
        <span className="mb-1 sm:mb-0 sm:mr-2">{icon}</span>
        <span className="text-xs sm:text-sm font-semibold">{label}</span>
    </button>
)

const Card: React.FC<{ children: React.ReactNode, className?: string, style?: React.CSSProperties }> = ({ children, className = '', style }) => (
    <div className="card-3d-wrapper">
        <div className={`card-3d bg-card-bg backdrop-blur-xl border border-card-border rounded-2xl shadow-lg ${className}`} style={style}>
            {children}
        </div>
    </div>
);

// --- Display Components for each Tab ---

const FlightCard: React.FC<{ flight: Flight }> = ({ flight }) => (
    <Card className="p-6 mb-8 animate-fade-in-up">
        <div className="flex justify-between items-start">
            <div>
                <h3 className="text-2xl font-bold text-accent-primary">Your Flight to {flight.arrival.split('T')[0]}</h3>
                <p className="text-text-secondary">{flight.airline} - {flight.flightNumber}</p>
            </div>
            <a href={flight.bookingUrl} target="_blank" rel="noopener noreferrer" className="bg-accent-secondary text-white font-bold py-2 px-5 rounded-lg hover:bg-purple-700 transition-colors pro-button">
                Book Now
            </a>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4 text-center border-t border-purple-100 pt-4">
            <div>
                <p className="text-sm text-text-secondary">Departure</p>
                <p className="font-semibold text-text-primary text-lg">{new Date(flight.departure).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                <p className="text-gray-500 text-sm">{new Date(flight.departure).toLocaleDateString()}</p>
            </div>
            <div className="flex flex-col items-center justify-center">
                <p className="text-sm text-text-secondary">Price</p>
                <p className="font-bold text-accent-primary text-2xl">${flight.price}</p>
            </div>
            <div>
                <p className="text-sm text-text-secondary">Arrival</p>
                <p className="font-semibold text-text-primary text-lg">{new Date(flight.arrival).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                 <p className="text-gray-500 text-sm">{new Date(flight.arrival).toLocaleDateString()}</p>
            </div>
        </div>
    </Card>
);

const HotelCard: React.FC<{ hotel: Hotel }> = ({ hotel }) => (
    <Card className="p-6">
        <h4 className="font-semibold text-lg text-accent-primary">{hotel.name}</h4>
        <p className="text-sm mt-2 text-text-secondary mb-4">{hotel.recommendationReason}</p>
        <div className="flex space-x-2">
            <a href={hotel.bookingUrl} target="_blank" rel="noopener noreferrer" className="flex-1 text-center bg-purple-100 text-accent-primary border border-purple-200 text-sm font-semibold py-2 px-4 rounded-lg hover:bg-purple-200 transition-colors pro-button flex items-center justify-center space-x-2">
                <Icons.ExternalLink />
                <span>View Hotel</span>
            </a>
            <a href={hotel.mapUrl} target="_blank" rel="noopener noreferrer" className="flex-1 text-center bg-white/80 border border-gray-300 text-gray-700 text-sm font-semibold py-2 px-4 rounded-lg hover:bg-gray-100 transition-colors pro-button flex items-center justify-center space-x-2">
                <Icons.MapPin />
                <span>View on Map</span>
            </a>
        </div>
    </Card>
);

const ActivityCard: React.FC<{ activity: Activity; isLast: boolean }> = ({ activity, isLast }) => (
    <div className="ml-4 pl-8 relative border-l-2 border-purple-200">
        <div className="absolute -left-[11px] top-0 w-5 h-5 bg-white ring-4 ring-purple-500 rounded-full"></div>
        <div className={`pt-1 pb-8 ${isLast ? '' : 'min-h-[100px]'}`}>
            <p className="font-bold text-accent-secondary">{activity.time}</p>
            <h4 className="font-semibold text-lg text-accent-primary">{activity.description}</h4>
            
            <div className="flex items-center flex-wrap mt-1 gap-x-4 gap-y-1">
                {activity.location && <p className="text-sm text-text-secondary flex items-center"><Icons.Location /> <span className="ml-2">{activity.location}</span></p>}
                {activity.googleMapsUrl && <a href={activity.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-accent-secondary hover:text-accent-primary font-semibold flex items-center transition-colors pro-button"><Icons.Directions /> <span className="ml-1.5">Get Directions</span></a>}
                {activity.officialWebsite && <a href={activity.officialWebsite} target="_blank" rel="noopener noreferrer" className="text-sm text-accent-secondary hover:text-accent-primary font-semibold flex items-center transition-colors pro-button"><Icons.ExternalLink /> <span className="ml-1.5">Official Site</span></a>}
            </div>

            {activity.details && <p className="text-sm mt-2 text-text-secondary">{activity.details}</p>}
            {activity.transportSuggestion && (
                 <div className="mt-3 p-3 bg-purple-500/5 rounded-lg border border-purple-200/50">
                    <p className="text-sm font-semibold text-accent-primary">Travel Suggestion:</p>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-text-secondary">{activity.transportSuggestion.company} to destination</span>
                        <a href={activity.transportSuggestion.bookingUrl} target="_blank" rel="noopener noreferrer" className="text-accent-secondary hover:underline font-semibold pro-button">Book Bus (${activity.transportSuggestion.price})</a>
                    </div>
                </div>
            )}
        </div>
    </div>
);

const DailyPlanCard: React.FC<{ plan: DailyPlan, style?: React.CSSProperties }> = ({ plan, style }) => (
    <Card className="p-6 overflow-hidden animate-fade-in-up" style={style}>
        <h3 className="text-2xl font-bold mb-6 text-accent-primary">Day {plan.day}: <span className="text-accent-secondary">{plan.theme}</span></h3>
        <div>
            {plan.activities.map((activity, index) => (
                <ActivityCard key={index} activity={activity} isLast={index === plan.activities.length - 1} />
            ))}
        </div>
    </Card>
);

const ExpenseTracker: React.FC<{ budget: Budget, tripId: string }> = ({ budget, tripId }) => {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [newExpense, setNewExpense] = useState({ description: '', amount: '', category: 'Food' as Expense['category'], date: new Date().toISOString().split('T')[0] });

    useEffect(() => {
        const storedExpenses = localStorage.getItem(`expenses_${tripId}`);
        if (storedExpenses) {
            setExpenses(JSON.parse(storedExpenses));
        }
    }, [tripId]);

    const handleAddExpense = () => {
        if (!newExpense.description || !newExpense.amount) return;
        const newExpensesList = [...expenses, { ...newExpense, amount: parseFloat(newExpense.amount), id: new Date().toISOString() }];
        setExpenses(newExpensesList);
        localStorage.setItem(`expenses_${tripId}`, JSON.stringify(newExpensesList));
        setNewExpense({ description: '', amount: '', category: 'Food', date: new Date().toISOString().split('T')[0] });
        setShowForm(false);
    };

    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const budgetItems = [
        { label: 'Accommodation', value: budget.accommodation },
        { label: 'Food', value: budget.food },
        { label: 'Activities', value: budget.activities },
        { label: 'Transportation', value: budget.transportation },
        { label: 'Shopping', value: budget.shopping },
    ];
    
    return (
        <div className="space-y-6">
            <Card className="p-6 animate-fade-in-up">
                <h3 className="text-2xl font-bold mb-2 text-accent-primary">Expense Tracker</h3>
                <div className="flex items-baseline gap-4">
                    <p className="text-4xl font-extrabold text-accent-secondary">${totalSpent.toLocaleString()}</p>
                    <p className="text-lg text-text-secondary">spent of ${budget.total.toLocaleString()} budget</p>
                </div>
                <div className="w-full bg-purple-200 rounded-full h-4 mt-4 overflow-hidden">
                    <div className="bg-gradient-to-r from-accent-secondary to-purple-500 h-4 rounded-full" style={{ width: `${Math.min((totalSpent / budget.total) * 100, 100)}%` }}></div>
                </div>
            </Card>

            <Card className="p-6 animate-fade-in-up" style={{animationDelay: '100ms'}}>
                 <div className="flex justify-between items-center mb-4">
                    <h4 className="text-xl font-bold text-accent-primary">Your Expenses</h4>
                    <button onClick={() => setShowForm(!showForm)} className="bg-accent-secondary text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors pro-button flex items-center space-x-2">
                        <Icons.Plus /> <span>{showForm ? 'Cancel' : 'Add Expense'}</span>
                    </button>
                 </div>
                {showForm && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 border border-purple-200 rounded-lg mb-4 bg-white/50">
                        <input type="text" placeholder="Description" value={newExpense.description} onChange={e => setNewExpense({...newExpense, description: e.target.value})} className="p-2 border rounded-md"/>
                        <input type="number" placeholder="Amount" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: e.target.value})} className="p-2 border rounded-md"/>
                        <select value={newExpense.category} onChange={e => setNewExpense({...newExpense, category: e.target.value as Expense['category']})} className="p-2 border rounded-md">
                            {['Accommodation', 'Food', 'Activities', 'Transportation', 'Shopping', 'Other'].map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <input type="date" value={newExpense.date} onChange={e => setNewExpense({...newExpense, date: e.target.value})} className="p-2 border rounded-md"/>
                        <button onClick={handleAddExpense} className="sm:col-span-2 bg-accent-primary text-white font-semibold py-2 rounded-lg pro-button">Save Expense</button>
                    </div>
                )}
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                    {expenses.length > 0 ? expenses.map(e => (
                        <div key={e.id} className="flex justify-between items-center p-2 bg-purple-100/50 rounded-md">
                            <div>
                                <p className="font-semibold text-text-primary">{e.description}</p>
                                <p className="text-xs text-text-secondary">{e.category} on {e.date}</p>
                            </div>
                            <p className="font-bold text-accent-primary">${e.amount.toLocaleString()}</p>
                        </div>
                    )) : <p className="text-text-secondary text-center py-4">No expenses added yet.</p>}
                </div>
            </Card>
        </div>
    );
};

const PackingListDisplay: React.FC<{ initialPackingList: PackingList }> = ({ initialPackingList }) => {
    // ... (Packing list implementation remains largely the same, just styled)
    const [packingList, setPackingList] = useState(initialPackingList);

    const handleToggle = (category: keyof PackingList, itemIndex: number) => {
        const updatedList = { ...packingList };
        const items = [...updatedList[category]];
        items[itemIndex] = { ...items[itemIndex], packed: !items[itemIndex].packed };
        updatedList[category] = items as any;
        setPackingList(updatedList);
    };
    
    const renderCategory = (title: string, items: PackingListItem[], categoryKey: keyof PackingList, style?: React.CSSProperties) => (
        items.length > 0 && (
            <Card className="p-6 animate-fade-in-up" style={style}>
                <h3 className="text-xl font-bold mb-4 text-accent-secondary">{title}</h3>
                <div className="space-y-3">
                    {items.map((item, index) => (
                         <label key={index} className="flex items-center cursor-pointer group">
                            <input
                                type="checkbox"
                                checked={item.packed}
                                onChange={() => handleToggle(categoryKey, index)}
                                className="w-5 h-5 bg-gray-100 border-gray-300 rounded text-accent-primary focus:ring-purple-400 focus:ring-2"
                            />
                            <span className={`ml-3 text-text-secondary group-hover:text-text-primary transition-colors ${item.packed ? 'line-through text-gray-400' : ''}`}>
                                {item.item}
                            </span>
                        </label>
                    ))}
                </div>
            </Card>
        )
    );

    const categories = [
        { title: "Clothing", items: packingList.clothing, key: 'clothing' as keyof PackingList },
        { title: "Documents", items: packingList.documents, key: 'documents' as keyof PackingList },
        { title: "Toiletries", items: packingList.toiletries, key: 'toiletries' as keyof PackingList },
        { title: "Electronics", items: packingList.electronics, key: 'electronics' as keyof PackingList },
        { title: "Miscellaneous", items: packingList.miscellaneous, key: 'miscellaneous' as keyof PackingList }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, index) => renderCategory(cat.title, cat.items, cat.key, { animationDelay: `${index * 100}ms` }))}
        </div>
    )
};

const EssentialsGuideDisplay: React.FC<{ guide: EssentialsGuide }> = ({ guide }) => {
    // ... (Essentials guide implementation remains largely the same, just styled)
    const [copiedPhrase, setCopiedPhrase] = useState<string | null>(null);

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedPhrase(text);
        setTimeout(() => setCopiedPhrase(null), 2000);
    };

    return (
        <div className="space-y-6 animate-fade-in-up">
            <Card className="p-6">
                <h3 className="text-xl font-bold mb-4 text-accent-secondary">Key Phrases</h3>
                <ul className="space-y-2">
                    {guide.phrases.map((p, i) => (
                        <li key={i} className="flex justify-between items-center bg-purple-100/50 p-2 rounded-md">
                            <div>
                                <p className="text-text-secondary">{p.phrase}</p>
                                <p className="text-text-primary font-semibold">{p.translation}</p>
                            </div>
                            <button onClick={() => handleCopy(p.translation)} className="text-xs text-accent-primary hover:text-accent-secondary font-bold transition-colors">
                                {copiedPhrase === p.translation ? 'Copied!' : 'COPY'}
                            </button>
                        </li>
                    ))}
                </ul>
            </Card>
            <Card className="p-6">
                <h3 className="text-xl font-bold mb-4 text-accent-secondary">Local Customs & Etiquette</h3>
                <ul className="list-disc list-inside space-y-2 text-text-secondary">
                    {guide.customs.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
            </Card>
             <Card className="p-6">
                <h3 className="text-xl font-bold mb-4 text-red-500">Emergency Numbers</h3>
                <div className="flex justify-around text-center">
                    <div>
                        <p className="font-semibold text-text-secondary">Police</p>
                        <p className="text-lg font-bold text-text-primary">{guide.emergency.police}</p>
                    </div>
                    <div>
                        <p className="font-semibold text-text-secondary">Ambulance</p>
                        <p className="text-lg font-bold text-text-primary">{guide.emergency.ambulance}</p>
                    </div>
                     <div>
                        <p className="font-semibold text-text-secondary">Fire</p>
                        <p className="text-lg font-bold text-text-primary">{guide.emergency.fire}</p>
                    </div>
                </div>
            </Card>
        </div>
    )
};

const WeatherDisplay: React.FC<{ forecast: WeatherForecast[] }> = ({ forecast }) => (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 animate-fade-in-up">
        {forecast.map((day, index) => (
            <Card key={index} className="p-4 text-center" style={{animationDelay: `${index * 50}ms`}}>
                <p className="font-bold text-accent-primary">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}</p>
                <div className="my-2 text-accent-secondary">
                    {Icons.Weather[day.icon] ? React.createElement(Icons.Weather[day.icon]) : <Icons.Weather.sunny />}
                </div>
                <p className="font-bold text-lg text-text-primary">{day.highTemp}°</p>
                <p className="text-sm text-text-secondary">{day.lowTemp}°</p>
            </Card>
        ))}
    </div>
);

const SafetyDisplay: React.FC<{ safety: SafetyInfo }> = ({ safety }) => (
     <div className="space-y-6 animate-fade-in-up">
        <Card className="p-6 text-center">
            <h3 className="text-xl font-bold text-accent-primary">Safety Score</h3>
            <p className={`text-6xl font-extrabold mt-2 ${safety.score > 7 ? 'text-green-500' : safety.score > 4 ? 'text-yellow-500' : 'text-red-500'}`}>{safety.score}<span className="text-2xl text-text-secondary">/10</span></p>
        </Card>
        <Card className="p-6">
            <h3 className="text-xl font-bold mb-4 text-accent-secondary">Travel Advisories</h3>
            {safety.advisories.length > 0 ? (
                <ul className="list-disc list-inside space-y-2 text-text-secondary">
                    {safety.advisories.map((a, i) => <li key={i}>{a}</li>)}
                </ul>
            ) : <p className="text-text-secondary">No major advisories at the moment. Always good to stay vigilant.</p>}
        </Card>
        <Card className="p-6">
            <h3 className="text-xl font-bold mb-4 text-accent-secondary">Safety Tips</h3>
            <ul className="list-disc list-inside space-y-2 text-text-secondary">
                {safety.tips.map((t, i) => <li key={i}>{t}</li>)}
            </ul>
        </Card>
    </div>
);


// --- Main Itinerary Display Component ---

interface ItineraryDisplayProps {
    itinerary: Itinerary;
    onNewTrip: () => void;
    quickQuery: string;
    setQuickQuery: (q: string) => void;
    handleQuickQuery: () => void;
    isQuerying: boolean;
    quickQueryResult: { text: string; sources: GroundingSource[] } | null;
    useMapsForQuery: boolean;
    setUseMapsForQuery: (use: boolean) => void;
    hasLocation: boolean;
}

export const ItineraryDisplay: React.FC<ItineraryDisplayProps> = ({ itinerary, onNewTrip, quickQuery, setQuickQuery, handleQuickQuery, isQuerying, quickQueryResult, useMapsForQuery, setUseMapsForQuery, hasLocation }) => {
    const [activeTab, setActiveTab] = useState<Tab>('itinerary');

    return (
        <div className="min-h-screen container mx-auto px-2 sm:px-6 lg:px-8 py-8 text-text-primary">
            <header className="text-center mb-6 animate-fade-in-up">
                <button onClick={onNewTrip} className="absolute top-6 left-2 sm:left-6 flex items-center space-x-2 text-accent-primary hover:text-accent-secondary transition-colors z-20 pro-button">
                    <Icons.ArrowLeft />
                    <span className="hidden sm:inline font-semibold">Plan New Trip</span>
                </button>
                <h1 className="text-4xl sm:text-5xl font-extrabold text-accent-primary">{itinerary.tripTitle}</h1>
                <p className="text-xl text-text-secondary mt-2">{itinerary.destination}</p>
            </header>

            <div className="sticky top-0 z-10 bg-white/30 backdrop-blur-xl mb-8 animate-fade-in-up rounded-xl border border-white/50 shadow-md" style={{ animationDelay: '100ms'}}>
                <div className="max-w-5xl mx-auto flex flex-wrap">
                    <TabButton label="Itinerary" icon={<Icons.Calendar />} isActive={activeTab === 'itinerary'} onClick={() => setActiveTab('itinerary')} />
                    <TabButton label="Expenses" icon={<Icons.Budget />} isActive={activeTab === 'expenses'} onClick={() => setActiveTab('expenses')} />
                    <TabButton label="Packing" icon={<Icons.Packing />} isActive={activeTab === 'packing'} onClick={() => setActiveTab('packing')} />
                    <TabButton label="Guide" icon={<Icons.Guide />} isActive={activeTab === 'guide'} onClick={() => setActiveTab('guide')} />
                    <TabButton label="Weather" icon={<Icons.Weather.cloudy />} isActive={activeTab === 'weather'} onClick={() => setActiveTab('weather')} />
                    <TabButton label="Safety" icon={<Icons.Shield />} isActive={activeTab === 'safety'} onClick={() => setActiveTab('safety')} />
                </div>
            </div>

            <main className="max-w-4xl mx-auto">
                {activeTab === 'itinerary' && (
                    <div className="space-y-8">
                        {itinerary.flightSuggestion && <FlightCard flight={itinerary.flightSuggestion} />}
                         {itinerary.hotelSuggestions && itinerary.hotelSuggestions.length > 0 && (
                            <div className="space-y-4 animate-fade-in-up" style={{ animationDelay: '200ms'}}>
                                <h3 className="text-2xl font-bold text-accent-primary">Hotel Suggestions</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {itinerary.hotelSuggestions.map((hotel, index) => <HotelCard key={index} hotel={hotel} />)}
                                </div>
                            </div>
                        )}
                        {itinerary.dailyPlans.map((plan, index) => (
                            <DailyPlanCard key={plan.day} plan={plan} style={{ animationDelay: `${300 + index * 100}ms` }}/>
                        ))}
                    </div>
                )}
                {activeTab === 'expenses' && <ExpenseTracker budget={itinerary.budget} tripId={itinerary.tripTitle.replace(/\s/g, '')} />}
                {activeTab === 'packing' && <PackingListDisplay initialPackingList={itinerary.packingList} />}
                {activeTab === 'guide' && <EssentialsGuideDisplay guide={itinerary.essentialsGuide} />}
                {activeTab === 'weather' && <WeatherDisplay forecast={itinerary.weatherForecast} />}
                {activeTab === 'safety' && <SafetyDisplay safety={itinerary.safetyInfo} />}

                
                <Card className="mt-12 p-6 animate-fade-in-up">
                    <h3 className="text-xl font-semibold mb-2 text-accent-primary">Have a quick question?</h3>
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-text-secondary text-sm">Get info on weather, events, or opening hours.</p>
                        {hasLocation && (
                             <label htmlFor="use-maps" className="flex items-center space-x-2 text-sm text-text-secondary cursor-pointer">
                                <input id="use-maps" type="checkbox" checked={useMapsForQuery} onChange={(e) => setUseMapsForQuery(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-accent-primary focus:ring-purple-400"/>
                                <span>Search nearby</span>
                            </label>
                        )}
                    </div>
                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                        <input
                            type="text"
                            value={quickQuery}
                            onChange={(e) => setQuickQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleQuickQuery()}
                            placeholder={useMapsForQuery ? "e.g., Best coffee near me" : `e.g., Is the Eiffel Tower open tomorrow?`}
                            className="flex-grow p-3 border border-purple-200 rounded-lg bg-white/50 text-text-primary placeholder-gray-500 focus:ring-2 focus:ring-accent-secondary focus:outline-none transition-all"
                        />
                        <button onClick={handleQuickQuery} disabled={isQuerying} className="bg-gradient-to-r from-accent-secondary to-purple-500 text-white font-bold py-3 px-6 rounded-md hover:from-purple-600 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-all pro-button">
                            {isQuerying ? <Icons.Spinner /> : 'Ask AI'}
                        </button>
                    </div>
                    {quickQueryResult && (
                        <div className="mt-6 p-4 bg-purple-100/30 rounded-lg border border-purple-200/50 animate-fade-in-up">
                            <p className="whitespace-pre-wrap text-text-primary">{quickQueryResult.text}</p>
                            {quickQueryResult.sources.length > 0 && (
                                <div className="mt-4 pt-3 border-t border-purple-200/50">
                                    <h4 className="text-sm font-semibold text-text-secondary">Sources:</h4>
                                    <ul className="list-disc list-inside mt-1 space-y-1">
                                        {quickQueryResult.sources.map((source, index) => {
                                            const link = source.web?.uri || source.maps?.uri;
                                            const title = source.web?.title || source.maps?.title;
                                            if (!link || !title) return null;
                                            return (
                                                <li key={index}>
                                                    <a href={link} target="_blank" rel="noopener noreferrer" className="text-xs text-accent-primary hover:underline">
                                                        {title}
                                                    </a>
                                                </li>
                                            )
                                        })}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </Card>
            </main>
        </div>
    );
};