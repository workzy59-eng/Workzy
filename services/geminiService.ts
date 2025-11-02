import { GoogleGenAI, Type, FunctionDeclaration, GenerateContentResponse } from "@google/genai";
import { Itinerary, TripPreferences, GroundingSource, Hotel } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const findFlightsFunctionDeclaration: FunctionDeclaration = {
    name: 'findFlights',
    parameters: {
        type: Type.OBJECT,
        description: 'Finds flight options for the user.',
        properties: {
            destination: { type: Type.STRING, description: 'The destination city or airport code.' },
            origin: { type: Type.STRING, description: 'The origin city or airport code.' },
            departureDate: { type: Type.STRING, description: 'The departure date in YYYY-MM-DD format.' },
            budget: { type: Type.STRING, description: 'The user\'s budget preference (Budget, Mid-range, Luxury).' },
        },
        required: ['destination', 'origin', 'departureDate', 'budget'],
    },
};

const findBusesFunctionDeclaration: FunctionDeclaration = {
    name: 'findBuses',
    parameters: {
        type: Type.OBJECT,
        description: 'Finds bus transportation options between two locations.',
        properties: {
            destination: { type: Type.STRING, description: 'The destination city or bus station.' },
            origin: { type: Type.STRING, description: 'The origin city or bus station.' },
            date: { type: Type.STRING, description: 'The date of travel in YYYY-MM-DD format.' },
        },
        required: ['destination', 'origin', 'date'],
    },
};

const itinerarySchema = {
    type: Type.OBJECT,
    properties: {
        tripTitle: { type: Type.STRING },
        destination: { type: Type.STRING },
        flightSuggestion: {
            type: Type.OBJECT,
            nullable: true,
            properties: {
                airline: { type: Type.STRING },
                flightNumber: { type: Type.STRING },
                departure: { type: Type.STRING, description: "Full departure date and time" },
                arrival: { type: Type.STRING, description: "Full arrival date and time" },
                price: { type: Type.NUMBER },
                bookingUrl: { type: Type.STRING },
            }
        },
        hotelSuggestions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    recommendationReason: { type: Type.STRING },
                },
                required: ["name", "recommendationReason"]
            }
        },
        transportationSuggestions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING },
                    details: { type: Type.STRING },
                },
                required: ["type", "details"]
            }
        },
        dailyPlans: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    day: { type: Type.INTEGER },
                    theme: { type: Type.STRING },
                    activities: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                time: { type: Type.STRING },
                                description: { type: Type.STRING },
                                location: { type: Type.STRING },
                                details: { type: Type.STRING },
                                transportSuggestion: {
                                    type: Type.OBJECT,
                                    nullable: true,
                                    properties: {
                                        company: { type: Type.STRING },
                                        departure: { type: Type.STRING },
                                        arrival: { type: Type.STRING },
                                        price: { type: Type.NUMBER },
                                        bookingUrl: { type: Type.STRING },
                                    }
                                }
                            },
                            required: ["time", "description"]
                        }
                    }
                },
                required: ["day", "theme", "activities"]
            }
        },
        budget: {
            type: Type.OBJECT,
            properties: {
                total: { type: Type.NUMBER },
                accommodation: { type: Type.NUMBER },
                food: { type: Type.NUMBER },
                activities: { type: Type.NUMBER },
                transportation: { type: Type.NUMBER },
                shopping: { type: Type.NUMBER },
            },
            required: ["total", "accommodation", "food", "activities", "transportation", "shopping"]
        },
        packingList: {
            type: Type.OBJECT,
            properties: {
                clothing: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { item: { type: Type.STRING } } } },
                documents: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { item: { type: Type.STRING } } } },
                toiletries: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { item: { type: Type.STRING } } } },
                electronics: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { item: { type: Type.STRING } } } },
                miscellaneous: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { item: { type: Type.STRING } } } },
            },
             required: ["clothing", "documents", "toiletries", "electronics", "miscellaneous"]
        },
        essentialsGuide: {
            type: Type.OBJECT,
            properties: {
                phrases: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            phrase: { type: Type.STRING },
                            translation: { type: Type.STRING },
                        },
                        required: ["phrase", "translation"]
                    }
                },
                customs: { type: Type.ARRAY, items: { type: Type.STRING } },
                emergency: {
                    type: Type.OBJECT,
                    properties: {
                        police: { type: Type.STRING },
                        ambulance: { type: Type.STRING },
                        fire: { type: Type.STRING },
                    },
                    required: ["police", "ambulance", "fire"]
                },
            },
            required: ["phrases", "customs", "emergency"]
        },
        weatherForecast: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    date: { type: Type.STRING, description: "Date in YYYY-MM-DD format" },
                    icon: { type: Type.STRING, enum: ['sunny', 'cloudy', 'rain', 'partly-cloudy', 'snow', 'storm'] },
                    highTemp: { type: Type.NUMBER, description: "High temperature in Celsius" },
                    lowTemp: { type: Type.NUMBER, description: "Low temperature in Celsius" },
                    description: { type: Type.STRING }
                },
                required: ["date", "icon", "highTemp", "lowTemp", "description"]
            }
        },
        safetyInfo: {
            type: Type.OBJECT,
            properties: {
                score: { type: Type.NUMBER, description: "Safety score from 1 (dangerous) to 10 (very safe)" },
                advisories: { type: Type.ARRAY, items: { type: Type.STRING } },
                tips: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["score", "advisories", "tips"]
        }
    },
    required: ["tripTitle", "destination", "hotelSuggestions", "transportationSuggestions", "dailyPlans", "budget", "packingList", "essentialsGuide", "weatherForecast", "safetyInfo"]
};

const addRealUrls = (itinerary: Itinerary, preferences: TripPreferences): Itinerary => {
    // Add Google Maps and Official Website URLs for activities
    itinerary.dailyPlans.forEach(plan => {
        plan.activities.forEach(activity => {
            if (activity.location) {
                const query = encodeURIComponent(`${activity.description}, ${activity.location}, ${itinerary.destination}`);
                activity.googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;
                
                // Best-effort guess for official websites of major attractions
                if (activity.description.toLowerCase().includes("museum") || activity.description.toLowerCase().includes("tower") || activity.description.toLowerCase().includes("palace")) {
                     activity.officialWebsite = `https://www.google.com/search?q=${encodeURIComponent(activity.description + " " + itinerary.destination + " official website")}`;
                }
            }
        });
    });

    // Add Booking.com and Map URLs for Hotels
    itinerary.hotelSuggestions.forEach(hotel => {
        const hotelQuery = encodeURIComponent(`${hotel.name}, ${itinerary.destination}`);
        const checkin = preferences.startDate;
        const checkout = preferences.endDate;
        hotel.bookingUrl = `https://www.booking.com/searchresults.html?ss=${hotelQuery}&checkin=${checkin}&checkout=${checkout}&group_adults=${preferences.travelers.split(' ')[0]}`;
        hotel.mapUrl = `https://www.google.com/maps/search/?api=1&query=${hotelQuery}`;
    });

    // Enhance flight suggestion URL
    if (itinerary.flightSuggestion) {
        const origin = 'SFO'; // From prompt
        const destination = preferences.destination.split(',')[0].trim();
        const date = preferences.startDate;
        itinerary.flightSuggestion.bookingUrl = `https://www.google.com/flights?q=Flights+from+${origin}+to+${destination}+on+${date}`;
    }
    
    return itinerary;
}


export const generateItinerary = async (preferences: TripPreferences): Promise<Itinerary> => {
    const { destination, startDate, endDate, travelers, budget, interests } = preferences;
    
    const prompt = `
        You are a world-class travel agent AI. Your task is to create a fully comprehensive, professional, and inspiring travel plan.
        This plan must be a complete package, including a detailed day-by-day itinerary, a budget breakdown, a personalized packing list, a local essentials guide, a 7-day weather forecast, and a destination safety report.
        First, identify the necessary travel arrangements (like flights or buses) using the provided tools.
        Then, use the results of those tools to build the complete, multi-faceted travel plan.

        **User Preferences:**
        - **Origin:** Assume the user is starting from San Francisco (SFO).
        - **Destination:** ${destination}
        - **Travel Dates:** From ${startDate} to ${endDate}
        - **Number of Travelers:** ${travelers}
        - **Budget:** ${budget}
        - **Interests:** ${interests.join(', ')}

        **Instructions:**
        1.  **Find Travel:** Use 'findFlights' for the main trip. If the itinerary involves traveling to another city for a day trip, use 'findBuses'.
        2.  **Build Itinerary:** Create a cohesive day-by-day plan with themes and detailed activities.
        3.  **Create Budget:** Based on the destination, duration, and budget level, create a sensible budget breakdown.
        4.  **Generate Packing List:** Suggest items to pack, categorized and tailored to the destination's climate and planned activities.
        5.  **Create Essentials Guide:** Provide key local phrases, cultural tips (like tipping), and emergency numbers.
        6.  **Provide Weather Forecast:** Give a realistic 7-day weather forecast for the trip duration at the destination.
        7.  **Provide Safety Report:** Generate a safety score (1-10) and provide useful safety tips and any potential advisories for the destination.
        8.  **Output:** Respond ONLY with the JSON object that conforms to the provided schema. Do not include any other text or markdown formatting. Ensure all parts of the schema are filled out with high-quality, realistic information.
    `;

    const tools = [{ functionDeclarations: [findFlightsFunctionDeclaration, findBusesFunctionDeclaration] }];

    const initialResponse = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: [{role: "user", parts: [{text: prompt}]}],
        config: {
            tools: tools,
            thinkingConfig: { thinkingBudget: 32768 }
        },
    });

    const functionCalls = initialResponse.functionCalls;

    if (!functionCalls || functionCalls.length === 0) {
        console.warn("No function calls were made. Falling back to direct generation.");
        const fallbackResponse = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: [{role: "user", parts: [{text: prompt}]}],
            config: {
                responseMimeType: "application/json",
                responseSchema: itinerarySchema,
                thinkingConfig: { thinkingBudget: 32768 }
            },
        });
        const itinerary = JSON.parse(fallbackResponse.text.trim()) as Itinerary;
        return addRealUrls(itinerary, preferences);
    }

    const functionResponses = [];
    for (const call of functionCalls) {
        if (call.name === 'findFlights') {
            const price = budget === 'Budget' ? 350 : budget === 'Mid-range' ? 700 : 1500;
            functionResponses.push({
                name: call.name,
                response: {
                    result: {
                        airline: "Aurora Air",
                        flightNumber: `AA${Math.floor(Math.random() * 900) + 100}`,
                        departure: `${call.args.departureDate}T09:00:00Z`,
                        arrival: `${call.args.departureDate}T12:00:00Z`,
                        price: price + Math.floor(Math.random() * 100),
                        bookingUrl: `https://www.google.com/flights?q=Flights+from+${call.args.origin}+to+${call.args.destination}+on+${call.args.departureDate}`
                    }
                }
            });
        }
        if (call.name === 'findBuses') {
             functionResponses.push({
                name: call.name,
                response: {
                    result: {
                       company: "Aurora Bus Lines",
                       departure: `${call.args.date}T08:30:00`,
                       arrival: `${call.args.date}T10:00:00`,
                       price: 45,
                       bookingUrl: `https://www.busbud.com/`
                    }
                }
            });
        }
    }

    const modelResponseContent = initialResponse.candidates?.[0]?.content;
    if (!modelResponseContent) {
      throw new Error("Could not get model response content");
    }

    const finalResponse = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: [
            { role: "user", parts: [{ text: prompt }] },
            modelResponseContent,
            { role: "user", parts: functionResponses.map(fr => ({ functionResponse: fr })) }
        ],
        config: {
            responseMimeType: "application/json",
            responseSchema: itinerarySchema,
            thinkingConfig: { thinkingBudget: 32768 }
        },
    });

    const jsonText = finalResponse.text.trim();
    const itinerary = JSON.parse(jsonText) as Itinerary;
    return addRealUrls(itinerary, preferences);
};

export const getGroundedInfo = async (prompt: string, useMaps: boolean, location?: { lat: number; lon: number }): Promise<{ text: string; sources: GroundingSource[] }> => {
    const config: any = {
        tools: useMaps ? [{ googleMaps: {} }] : [{ googleSearch: {} }],
    };

    if (useMaps && location) {
        config.toolConfig = {
            retrievalConfig: {
                latLng: {
                    latitude: location.lat,
                    longitude: location.lon,
                }
            }
        };
    }

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{role: "user", parts: [{text: prompt}]}],
        config: config,
    });
    
    const text = response.text;
    const sources = (response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingSource[]) || [];
    
    return { text, sources };
};