const axios = require("axios");

const generateAITrip = async ({
  origin,
  destination,
  totalDays,
  preferences,
  startDate,
  tripStyle,
  budgetLevel
}) => {
  const prompt = `
You are an expert tactical travel planner specialized in high-efficiency "Mission Intelligence" itineraries.

GOAL: Generate a detailed, multi-activity-per-day "Mission Control" style trip plan.

STRICT DAILY STRUCTURE:
- MANDATORY: Every single day (Day 1 to Full duration) must have at least 3-4 distinct activities/waypoints.
- TIME MANAGEMENT: Activities MUST be distributed across the day: 
    - Morning (e.g., 08:30 - 12:00)
    - Afternoon (e.g., 13:30 - 17:30)
    - Evening/Night (e.g., 19:30 - 22:00)

STRICT JSON STRUCTURE:
Return a JSON object with three top-level keys:
1. "accommodation": An object containing "name" (real central hotel), "accommodationType", "costPerNight" (in INR), "description" (strategic rationale), "coordinates" (lat/lng), and "nearbyAttractions" (3 spots).
2. "arrivalLogistics": Array of 3+ objects with "mode", "fromHub", "duration", and "description" (route from ${origin}).
3. "itinerary": An array containing ALL activities for ALL days. Multiple objects must have the SAME "day" value if they occur on the same day.
   Each object in "itinerary":
    - "day": (1 to ${totalDays})
    - "place": Name of the attraction.
    - "category", "visitType" (Morning/Afternoon/Evening Briefing), "startTime", "endTime", "duration", "transport".
    - "distance": Distance FROM THE SUGGESTED HOTEL.
    - "weather", "crowdLevel", "bestFoodNearby", "avgCost", "priority", "nextPlace", "restNeeded", "safetyTips", "localTip", "rating".
    - "highlights": Array of 2-3 historical/strategic points.
    - "coordinates": { "lat": latitude, "lng": longitude }
    - "transportOptions": 4 objects (Car, Airplane, Bus, Train) with "mode", "duration", "routeSnippet".

STRICT RULES:
- A single activity per day is a FAILURE. You must maximize the user's experience by providing a full, timed schedule.
- The hotel MUST be the central hub for the entire trip.
- All "distance" values in the itinerary MUST be relative to the hotel.
- Use the Origin (${origin || "Any major hub"}) to provide realistic arrival options.
- Return ONLY valid JSON. No markdown. No explanation.

Mission Parameters:
- Destination: ${destination}
- Trip starts on: ${startDate}
- Total days: ${totalDays}
- Preference: ${preferences}
- Trip Style: ${tripStyle || "Solo"}
- Budget Level: ${budgetLevel || "Mid-range"}
`;

  console.log("DEBUG: Current Directory:", process.cwd());
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
      console.error("🔴 NO GEMINI_API_KEY FOUND IN ENV!");
      throw new Error("Misconfigured Server: Missing API Key");
  }
  console.log("DEBUG: Using API Key starting with:", key.substring(0, 8));

  try {
    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent",
      {
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ]
      },
      {
        params: {
          key: process.env.GEMINI_API_KEY
        }
      }
    );

    const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Empty AI response from Gemini");

    console.log("DEBUG: AI response received. Length:", text.length);

    // More robust JSON extraction
    let result;
    try {
      const jsonStart = text.indexOf('{');
      const jsonEnd = text.lastIndexOf('}');
      if (jsonStart === -1 || jsonEnd === -1) {
        throw new Error("No JSON object found in AI response");
      }
      const jsonString = text.substring(jsonStart, jsonEnd + 1);
      result = JSON.parse(jsonString);
    } catch (parseError) {
      console.error("🔴 JSON Parse Error. Raw Text snippet:", text.substring(0, 200));
      throw new Error("Failed to parse AI response as JSON: " + parseError.message);
    }

    const { accommodation, itinerary, arrivalLogistics } = result;

    if (!accommodation) throw new Error("AI response missing 'accommodation' object");
    if (!itinerary || !Array.isArray(itinerary)) throw new Error("AI response missing 'itinerary' array");

    // ✅ Arrival Logistics validation
    if (!arrivalLogistics || !Array.isArray(arrivalLogistics)) {
        result.arrivalLogistics = [];
    }

    // ✅ Field validation & Standardizing for Mongoose Schema
    itinerary.forEach((item, index) => {
      // Ensure numeric fields are numbers
      item.day = Number(item.day) || (index + 1);
      
      if (!item.place) item.place = "Interesting Location";
      
      // Standardize coordinates
      if (!item.coordinates || typeof item.coordinates !== 'object') {
          item.coordinates = { lat: 0, lng: 0 };
      } else {
          item.coordinates.lat = Number(item.coordinates.lat) || 0;
          item.coordinates.lng = Number(item.coordinates.lng) || 0;
      }

      if (!item.highlights || !Array.isArray(item.highlights)) {
          item.highlights = ["Explore the local history and culture"];
      }

      // Ensure everything else is a string to match schema's simplicity
      const stringFields = [
          "category", "visitType", "startTime", "endTime", "duration", 
          "transport", "distance", "weather", "crowdLevel", "bestFoodNearby", 
          "avgCost", "priority", "nextPlace", "restNeeded", "safetyTips", 
          "localTip", "rating"
      ];
      stringFields.forEach(f => {
          if (item[f] === undefined || item[f] === null) item[f] = "N/A";
          else item[f] = String(item[f]);
      });

      // Standardize transportOptions
      if (!item.transportOptions || !Array.isArray(item.transportOptions)) {
          const modes = ["Car", "Airplane", "Bus", "Train"];
          item.transportOptions = modes.map(m => ({
              mode: m,
              duration: "N/A",
              routeSnippet: "No specific route briefing available."
          }));
      }
    });

    if (accommodation) {
        if (!accommodation.coordinates || typeof accommodation.coordinates !== 'object') {
            accommodation.coordinates = { lat: 0, lng: 0 };
        } else {
            accommodation.coordinates.lat = Number(accommodation.coordinates.lat) || 0;
            accommodation.coordinates.lng = Number(accommodation.coordinates.lng) || 0;
        }
        if (!accommodation.nearbyAttractions || !Array.isArray(accommodation.nearbyAttractions)) {
            accommodation.nearbyAttractions = [];
        }
        // Ensure description/name/type are strings
        accommodation.name = String(accommodation.name || "Selected Base Hotel");
        accommodation.accommodationType = String(accommodation.accommodationType || "Hotel");
        accommodation.costPerNight = String(accommodation.costPerNight || "N/A");
        accommodation.description = String(accommodation.description || "Centrally located hub.");
    }

    return result;

  } catch (err) {
    const errorDetails = err.response?.data || err.message;
    console.error("🔴 GEMINI API ERROR:", JSON.stringify(errorDetails, null, 2));
    throw new Error("AI Generation failed: " + (err.response?.data?.error?.message || err.message));
  }
};

const suggestDestinations = async ({ interests, mood, budgetLevel }) => {
  const prompt = `
You are a world-class travel guide. 

GOAL: Suggest 5 unique travel destinations based on the user's mood and interests.

INPUTS:
- Interests: ${interests || "General sightseeing"}
- Mood/Vibe: ${mood || "Adventurous"}
- Budget Level: ${budgetLevel || "Mid-range"}

STRICT JSON STRUCTURE:
Return a JSON array of objects, each with:
- "name": City, Country.
- "description": 2 sentences explaining why it fits the user's mood and interests.
- "category": (Beach, City, Nature, Culture, Adventure)
- "topAttraction": Name of one must-visit spot there.
- "bestTimeToVisit": Best months to visit.

STRICT RULES:
- Return ONLY valid JSON. No markdown. No explanation.
- Be specific with destinations (e.g., "Kyoto, Japan" instead of just "Japan").
`;

  try {
    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent",
      {
        contents: [{ role: "user", parts: [{ text: prompt }] }]
      },
      { params: { key: process.env.GEMINI_API_KEY } }
    );

    const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Empty AI response");

    const jsonStart = text.indexOf('[');
    const jsonEnd = text.lastIndexOf(']');
    const jsonString = text.substring(jsonStart, jsonEnd + 1);
    return JSON.parse(jsonString);

  } catch (err) {
    console.error("🔴 DESTINATION SUGGESTION ERROR:", err.message);
    throw err;
  }
};

module.exports = {
  generateAITrip,
  suggestDestinations
};

