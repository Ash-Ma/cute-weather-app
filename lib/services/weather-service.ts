/**
 * Weather Service - Handles all OpenWeatherMap API calls
 * Uses the free tier API with 60 calls per minute limit
 */

import Constants from "expo-constants";

const BASE_URL = "https://api.openweathermap.org/data/2.5";

// Get API key from Expo Constants or environment
function getApiKey(): string {
  try {
    // Try to get from Constants.expoConfig.extra first (app.config.ts)
    const keyFromConfig = (Constants.expoConfig?.extra as any)?.EXPO_PUBLIC_WEATHER_API_KEY;
    if (keyFromConfig) {
      console.log("Using API key from Constants.expoConfig");
      return keyFromConfig;
    }
  } catch (err) {
    console.error("Error accessing Constants.expoConfig:", err);
  }

  // Fallback to process.env for development
  const keyFromEnv = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
  if (keyFromEnv) {
    console.log("Using API key from process.env");
    return keyFromEnv;
  }

  console.error("EXPO_PUBLIC_WEATHER_API_KEY is not configured");
  return "";
}

export interface WeatherData {
  city: string;
  country: string;
  temperature: number;
  condition: string;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  pressure: number;
  uvIndex: number;
  icon: string;
  description: string;
  sunrise: number;
  sunset: number;
}

export interface HourlyForecast {
  time: string;
  timestamp: number;
  temperature: number;
  icon: string;
  condition: string;
  humidity: number;
  windSpeed: number;
}

export interface DayForecast {
  day: string;
  date: string;
  timestamp: number;
  high: number;
  low: number;
  condition: string;
  icon: string;
  precipitation: number;
  humidity: number;
  windSpeed: number;
  description: string;
}

export interface City {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  temperature?: number;
}

/**
 * Map OpenWeatherMap icon codes to our icon names
 */
function mapWeatherIcon(iconCode: string): string {
  const iconMap: Record<string, string> = {
    "01d": "sun",
    "01n": "moon",
    "02d": "cloud",
    "02n": "cloud",
    "03d": "cloud",
    "03n": "cloud",
    "04d": "cloud",
    "04n": "cloud",
    "09d": "cloud-rain",
    "09n": "cloud-rain",
    "10d": "cloud-rain",
    "10n": "cloud-rain",
    "11d": "storm",
    "11n": "storm",
    "13d": "snow",
    "13n": "snow",
    "50d": "wind",
    "50n": "wind",
  };
  return iconMap[iconCode] || "cloud";
}

/**
 * Format time from timestamp
 */
function formatTime(timestamp: number, format: "time" | "date" | "day"): string {
  const date = new Date(timestamp * 1000);

  if (format === "time") {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } else if (format === "date") {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } else {
    return date.toLocaleDateString("en-US", { weekday: "short" });
  }
}

/**
 * Convert m/s to km/h
 */
function msToKmh(ms: number): number {
  return Math.round(ms * 3.6);
}

/**
 * Fetch current weather for a city
 */
export async function getCurrentWeather(
  cityName: string
): Promise<WeatherData | null> {
  try {
    const API_KEY = getApiKey();
    if (!API_KEY) {
      console.error("Weather API key not configured");
      throw new Error("Weather API key not configured");
    }

    // Fetch current weather by city name
    const url = `${BASE_URL}/weather?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`;
    console.log(`Fetching weather for: ${cityName}`);

    const weatherResponse = await fetch(url);

    if (!weatherResponse.ok) {
      const errorData = await weatherResponse.json().catch(() => ({}));
      if (weatherResponse.status === 401 || weatherResponse.status === 403) {
        console.error("Invalid API key or unauthorized", errorData);
      } else if (weatherResponse.status === 404) {
        console.error(`City not found: ${cityName}`, errorData);
      } else {
        console.error(`API error (${weatherResponse.status}):`, errorData);
      }
      return null;
    }

    const data = await weatherResponse.json();

    return {
      city: data.name,
      country: data.sys.country,
      temperature: Math.round(data.main.temp),
      condition: data.weather[0].main,
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      windSpeed: msToKmh(data.wind.speed),
      pressure: data.main.pressure,
      uvIndex: 0,
      icon: mapWeatherIcon(data.weather[0].icon),
      description: data.weather[0].description,
      sunrise: data.sys.sunrise,
      sunset: data.sys.sunset,
    };
  } catch (error) {
    console.error("Error fetching current weather:", error);
    return null;
  }
}

/**
 * Fetch 5-day forecast (3-hour intervals) and process into daily + hourly
 */
export async function getForecast(
  cityName: string
): Promise<{ daily: DayForecast[]; hourly: HourlyForecast[] } | null> {
  try {
    const API_KEY = getApiKey();
    if (!API_KEY) {
      throw new Error("Weather API key not configured");
    }

    // Get coordinates from city name
    const geoResponse = await fetch(
      `${BASE_URL}/weather?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`
    );

    if (!geoResponse.ok) {
      return null;
    }

    const geoData = await geoResponse.json();

    // Get 5-day forecast
    const forecastResponse = await fetch(
      `${BASE_URL}/forecast?lat=${geoData.coord.lat}&lon=${geoData.coord.lon}&appid=${API_KEY}&units=metric`
    );

    if (!forecastResponse.ok) {
      throw new Error("Failed to fetch forecast data");
    }

    const data = await forecastResponse.json();

    // Process hourly forecast (next 12 hours)
    const hourly: HourlyForecast[] = data.list.slice(0, 4).map((item: any) => ({
      time: formatTime(item.dt, "time"),
      timestamp: item.dt,
      temperature: Math.round(item.main.temp),
      icon: mapWeatherIcon(item.weather[0].icon),
      condition: item.weather[0].main,
      humidity: item.main.humidity,
      windSpeed: msToKmh(item.wind.speed),
    }));

    // Process daily forecast (group by day)
    const dailyMap = new Map<string, any[]>();

    data.list.forEach((item: any) => {
      const dateKey = formatTime(item.dt, "date");
      if (!dailyMap.has(dateKey)) {
        dailyMap.set(dateKey, []);
      }
      dailyMap.get(dateKey)!.push(item);
    });

    const daily: DayForecast[] = Array.from(dailyMap.entries())
      .slice(0, 7)
      .map(([dateStr, items]) => {
        const temps = items.map((i: any) => i.main.temp);
        const firstItem = items[0];
        const precipitationChance = items.reduce(
          (sum: number, i: any) => sum + (i.pop || 0),
          0
        ) / items.length;

        return {
          day: formatTime(firstItem.dt, "day"),
          date: dateStr,
          timestamp: firstItem.dt,
          high: Math.round(Math.max(...temps)),
          low: Math.round(Math.min(...temps)),
          condition: firstItem.weather[0].main,
          icon: mapWeatherIcon(firstItem.weather[0].icon),
          precipitation: Math.round(precipitationChance * 100),
          humidity: Math.round(
            items.reduce((sum: number, i: any) => sum + i.main.humidity, 0) /
              items.length
          ),
          windSpeed: msToKmh(
            items.reduce((sum: number, i: any) => sum + i.wind.speed, 0) /
              items.length
          ),
          description: firstItem.weather[0].description,
        };
      });

    return { daily, hourly };
  } catch (error) {
    console.error("Error fetching forecast:", error);
    return null;
  }
}

/**
 * Search for cities by name
 */
export async function searchCities(query: string): Promise<City[]> {
  try {
    const API_KEY = getApiKey();
    if (!API_KEY || query.length < 2) {
      return [];
    }

    const response = await fetch(
      `${BASE_URL}/find?q=${encodeURIComponent(query)}&appid=${API_KEY}&units=metric&type=like&cnt=10`
    );

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    return data.list.map((item: any, index: number) => ({
      id: `${item.id}-${index}`,
      name: item.name,
      country: item.sys.country,
      lat: item.coord.lat,
      lon: item.coord.lon,
      temperature: Math.round(item.main.temp),
    }));
  } catch (error) {
    console.error("Error searching cities:", error);
    return [];
  }
}

/**
 * Get weather for coordinates (for geolocation)
 */
export async function getWeatherByCoordinates(
  lat: number,
  lon: number
): Promise<WeatherData | null> {
  try {
    const API_KEY = getApiKey();
    if (!API_KEY) {
      throw new Error("Weather API key not configured");
    }

    const response = await fetch(
      `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch weather data");
    }

    const data = await response.json();

    return {
      city: data.name,
      country: data.sys.country,
      temperature: Math.round(data.main.temp),
      condition: data.weather[0].main,
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      windSpeed: msToKmh(data.wind.speed),
      pressure: data.main.pressure,
      uvIndex: 0,
      icon: mapWeatherIcon(data.weather[0].icon),
      description: data.weather[0].description,
      sunrise: data.sys.sunrise,
      sunset: data.sys.sunset,
    };
  } catch (error) {
    console.error("Error fetching weather by coordinates:", error);
    return null;
  }
}
