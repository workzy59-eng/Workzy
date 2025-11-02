import React from 'react';
import { TripPreferences, Itinerary, GroundingSource } from '../types';
import { generateItinerary, getGroundedInfo } from '../services/geminiService';
import { ItineraryDisplay } from './ItineraryDisplay';
import { Loader } from './Loader';
import { Icons } from './Icons';

const interestsList = ["History", "Art & Culture", "Food", "Adventure", "Nature", "Nightlife", "Shopping", "Relaxation"];

const AnimatedGlobe = () => (
    <div className="w-48 h-48 sm:w-64 sm:h-64 mx-auto mb-4 relative">
        <Icons.Globe className="w-full h-full text-purple-200" />
    </div>
);


export const TripPlanner: React.FC = () => {
    const [preferences, setPreferences] = React.useState<TripPreferences>({
        destination: '',
        startDate: '',
        endDate: '',
        travelers: '2 adults',
        budget: 'Mid-range',
        interests: ['History', 'Food'],
    });
    const [itinerary, setItinerary] = React.useState<Itinerary | null>(null);
    const [isLoading, setIsLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const [quickQuery, setQuickQuery] = React.useState('');
    const [quickQueryResult, setQuickQueryResult] = React.useState<{ text: string; sources: GroundingSource[] } | null>(null);
    const [isQuerying, setIsQuerying] = React.useState(false);
    const [userLocation, setUserLocation] = React.useState<{ lat: number; lon: number } | null>(null);
    const [useMapsForQuery, setUseMapsForQuery] = React.useState(false);

    React.useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setUserLocation({
                    lat: position.coords.latitude,
                    lon: position.coords.longitude,
                });
            },
            (err) => {
                console.warn(`Could not get user location: ${err.message}`);
            }
        );
    }, []);

    const handleInterestToggle = (interest: string) => {
        setPreferences(prev => ({
            ...prev,
            interests: prev.interests.includes(interest)
                ? prev.interests.filter(i => i !== interest)
                : [...prev.interests, interest]
        }));
    };

    const handlePlanTrip = React.useCallback(async () => {
        if (!preferences.destination || !preferences.startDate || !preferences.endDate) {
            setError("Please fill in destination and dates.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setItinerary(null);
        setQuickQueryResult(null);
        try {
            const result = await generateItinerary(preferences);
            setItinerary(result);
        } catch (err) {
            console.error(err);
            setError("Failed to generate itinerary. The AI might be busy, or there was an issue with the request. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }, [preferences]);

    const handleQuickQuery = React.useCallback(async () => {
        if (!quickQuery.trim()) return;
        setIsQuerying(true);
        setQuickQueryResult(null);
        try {
            let prompt = `Answer this question concisely: ${quickQuery}`;
            if (useMapsForQuery) {
                prompt += ` (in relation to the user's current location)`
            } else {
                prompt += ` (in relation to a trip to ${itinerary?.destination || preferences.destination})`
            }

            const result = await getGroundedInfo(prompt, useMapsForQuery, userLocation || undefined);
            setQuickQueryResult(result);
        } catch (err) {
            console.error(err);
            setQuickQueryResult({ text: "Sorry, I couldn't get an answer for that.", sources: [] });
        } finally {
            setIsQuerying(false);
            setQuickQuery('');
        }
    }, [quickQuery, itinerary, preferences.destination, useMapsForQuery, userLocation]);
    
    const resetPlanner = () => {
        setItinerary(null);
        setError(null);
        setQuickQueryResult(null);
        setPreferences({
            destination: '',
            startDate: '',
            endDate: '',
            travelers: '2 adults',
            budget: 'Mid-range',
            interests: ['History', 'Food'],
        })
    };

    if (isLoading) {
        return <Loader />;
    }

    if (itinerary) {
        return (
            <ItineraryDisplay 
                itinerary={itinerary} 
                onNewTrip={resetPlanner}
                quickQuery={quickQuery}
                setQuickQuery={setQuickQuery}
                handleQuickQuery={handleQuickQuery}
                isQuerying={isQuerying}
                quickQueryResult={quickQueryResult}
                useMapsForQuery={useMapsForQuery}
                setUseMapsForQuery={setUseMapsForQuery}
                hasLocation={!!userLocation}
            />
        );
    }
    
    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 text-gray-800">
            <div className="w-full max-w-3xl mx-auto bg-card-bg backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-card-border" style={{boxShadow: '0 25px 50px -12px var(--shadow-color)'}}>
                <div className="text-center mb-6">
                    <AnimatedGlobe />
                    <h1 className="text-4xl md:text-5xl font-extrabold text-accent-primary animate-fade-in-up">
                        Design Your Dream Getaway
                    </h1>
                    <p className="text-text-secondary mt-2 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                        Let our AI craft a personalized journey just for you.
                    </p>
                </div>
                
                {error && <div className="bg-red-500/10 border border-red-500/20 text-red-700 px-4 py-3 rounded-md mb-6" role="alert">{error}</div>}

                <div className="space-y-6">
                     <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                        <label htmlFor="destination" className="block text-sm font-semibold text-text-primary mb-2">Destination</label>
                        <input type="text" id="destination" value={preferences.destination} onChange={e => setPreferences({...preferences, destination: e.target.value})} placeholder="e.g., Kyoto, Japan" className="w-full p-3 border border-purple-200 rounded-lg bg-white/50 text-text-primary placeholder-gray-500 focus:ring-2 focus:ring-accent-secondary focus:outline-none transition-all"/>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                        <div>
                           <label htmlFor="startDate" className="block text-sm font-semibold text-text-primary mb-2">Start Date</label>
                            <input type="date" id="startDate" value={preferences.startDate} onChange={e => setPreferences({...preferences, startDate: e.target.value})} className="w-full p-3 border border-purple-200 rounded-lg bg-white/50 text-text-primary focus:ring-2 focus:ring-accent-secondary focus:outline-none transition-all"/>
                        </div>
                        <div>
                            <label htmlFor="endDate" className="block text-sm font-semibold text-text-primary mb-2">End Date</label>
                            <input type="date" id="endDate" value={preferences.endDate} onChange={e => setPreferences({...preferences, endDate: e.target.value})} className="w-full p-3 border border-purple-200 rounded-lg bg-white/50 text-text-primary focus:ring-2 focus:ring-accent-secondary focus:outline-none transition-all"/>
                        </div>
                    </div>
                    <div className="animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                        <label htmlFor="travelers" className="block text-sm font-semibold text-text-primary mb-2">Travelers</label>
                        <input type="text" id="travelers" value={preferences.travelers} onChange={e => setPreferences({...preferences, travelers: e.target.value})} placeholder="e.g., 2 adults, 1 child" className="w-full p-3 border border-purple-200 rounded-lg bg-white/50 text-text-primary placeholder-gray-500 focus:ring-2 focus:ring-accent-secondary focus:outline-none transition-all"/>
                    </div>
                    <div className="animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
                        <label className="block text-sm font-semibold text-text-primary mb-2">Budget</label>
                        <div className="flex space-x-2 bg-purple-500/10 p-1 rounded-xl">
                           {(['Budget', 'Mid-range', 'Luxury'] as const).map(b => (
                               <button key={b} onClick={() => setPreferences({...preferences, budget: b})} className={`flex-1 py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-300 pro-button ${preferences.budget === b ? 'bg-accent-secondary text-white shadow-lg' : 'bg-transparent text-accent-primary hover:bg-white/50'}`}>{b}</button>
                           ))}
                        </div>
                    </div>
                    <div className="animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                        <label className="block text-sm font-semibold text-text-primary mb-2">Interests</label>
                        <div className="flex flex-wrap gap-2">
                            {interestsList.map(interest => (
                                <button key={interest} onClick={() => handleInterestToggle(interest)} className={`py-2 px-4 rounded-full text-sm font-semibold transition-colors duration-300 border pro-button ${preferences.interests.includes(interest) ? 'bg-purple-100 text-accent-primary border-accent-secondary' : 'bg-white/50 text-text-secondary border-purple-200 hover:bg-purple-100/50'}`}>
                                    {interest}
                                </button>
                            ))}
                        </div>
                    </div>
                    <button onClick={handlePlanTrip} className="w-full bg-gradient-to-r from-accent-secondary to-purple-500 text-white font-bold py-4 px-4 rounded-lg hover:from-purple-600 hover:to-purple-500 transition-all focus:outline-none focus:ring-4 focus:ring-purple-300/50 flex items-center justify-center space-x-2 text-lg animate-fade-in-up pro-button" style={{ animationDelay: '0.7s' }}>
                        <Icons.Wand />
                        <span>Generate My Trip</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TripPlanner;