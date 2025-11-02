export interface TripPreferences {
  destination: string;
  startDate: string;
  endDate: string;
  travelers: string;
  budget: 'Budget' | 'Mid-range' | 'Luxury';
  interests: string[];
}

export interface Activity {
  time: string;
  description: string;
  location?: string;
  details?: string;
  transportSuggestion?: Bus;
  googleMapsUrl?: string;
  officialWebsite?: string;
}

export interface DailyPlan {
  day: number;
  theme: string;
  activities: Activity[];
}

export interface Transportation {
  type: string;
  details: string;
}

export interface Hotel {
  name: string;
  recommendationReason: string;
  bookingUrl?: string;
  mapUrl?: string;
}

export interface Flight {
  airline: string;
  flightNumber: string;
  departure: string;
  arrival: string;
  price: number;
  bookingUrl: string;
}

export interface Bus {
    company: string;
    departure: string;
    arrival: string;
    price: number;
    bookingUrl: string;
}

export interface Budget {
    total: number;
    accommodation: number;
    food: number;
    activities: number;
    transportation: number;
    shopping: number;
}

export interface PackingListItem {
    item: string;
    packed: boolean;
}

export interface PackingList {
    clothing: PackingListItem[];
    documents: PackingListItem[];
    toiletries: PackingListItem[];
    electronics: PackingListItem[];
    miscellaneous: PackingListItem[];
}

export interface EssentialPhrase {
    phrase: string;
    translation: string;
}

export interface EssentialsGuide {
    phrases: EssentialPhrase[];
    customs: string[];
    emergency: {
        police: string;
        ambulance: string;
        fire: string;
    };
}

export interface WeatherForecast {
    date: string;
    icon: 'sunny' | 'cloudy' | 'rain' | 'partly-cloudy' | 'snow' | 'storm';
    highTemp: number; // Celsius
    lowTemp: number; // Celsius
    description: string;
}

export interface SafetyInfo {
    score: number; // Out of 10
    advisories: string[];
    tips: string[];
}

export interface Expense {
    id: string;
    description: string;
    amount: number;
    category: 'Accommodation' | 'Food' | 'Activities' | 'Transportation' | 'Shopping' | 'Other';
    date: string;
}

export interface Itinerary {
  tripTitle: string;
  destination: string;
  hotelSuggestions: Hotel[];
  transportationSuggestions: Transportation[];
  dailyPlans: DailyPlan[];
  flightSuggestion?: Flight;
  budget: Budget;
  packingList: PackingList;
  essentialsGuide: EssentialsGuide;
  weatherForecast: WeatherForecast[];
  safetyInfo: SafetyInfo;
}

export interface GroundingSource {
    web?: {
        uri: string;
        title: string;
    };
    maps?: {
        uri: string;
        title: string;
    }
}