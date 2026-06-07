/**
 * Mock Weather Service - Provides demo data when API is unavailable
 * This is used as a fallback to showcase the app functionality
 */

import type { WeatherData, HourlyForecast, DayForecast, City } from "./weather-service";

export const mockWeatherData: Record<string, WeatherData> = {
  london: {
    city: "London",
    country: "GB",
    temperature: 15,
    condition: "Partly Cloudy",
    feelsLike: 14,
    humidity: 72,
    windSpeed: 12,
    pressure: 1013,
    uvIndex: 3,
    icon: "cloud",
    description: "partly cloudy",
    sunrise: 1717762800,
    sunset: 1717821600,
  },
  newyork: {
    city: "New York",
    country: "US",
    temperature: 22,
    condition: "Sunny",
    feelsLike: 21,
    humidity: 65,
    windSpeed: 8,
    pressure: 1015,
    uvIndex: 6,
    icon: "sun",
    description: "clear sky",
    sunrise: 1717762800,
    sunset: 1717821600,
  },
  tokyo: {
    city: "Tokyo",
    country: "JP",
    temperature: 28,
    condition: "Rainy",
    feelsLike: 30,
    humidity: 85,
    windSpeed: 15,
    pressure: 1008,
    uvIndex: 4,
    icon: "cloud-rain",
    description: "light rain",
    sunrise: 1717762800,
    sunset: 1717821600,
  },
  sydney: {
    city: "Sydney",
    country: "AU",
    temperature: 18,
    condition: "Mostly Cloudy",
    feelsLike: 17,
    humidity: 70,
    windSpeed: 10,
    pressure: 1012,
    uvIndex: 5,
    icon: "cloud",
    description: "overcast clouds",
    sunrise: 1717762800,
    sunset: 1717821600,
  },
};

export const mockHourlyForecast: HourlyForecast[] = [
  {
    time: "12 PM",
    timestamp: 1717800000,
    temperature: 15,
    icon: "cloud",
    condition: "Cloudy",
    humidity: 72,
    windSpeed: 12,
  },
  {
    time: "1 PM",
    timestamp: 1717803600,
    temperature: 16,
    icon: "sun",
    condition: "Sunny",
    humidity: 70,
    windSpeed: 11,
  },
  {
    time: "2 PM",
    timestamp: 1717807200,
    temperature: 17,
    icon: "sun",
    condition: "Sunny",
    humidity: 68,
    windSpeed: 10,
  },
  {
    time: "3 PM",
    timestamp: 1717810800,
    temperature: 16,
    icon: "cloud",
    condition: "Cloudy",
    humidity: 70,
    windSpeed: 12,
  },
];

export const mockDailyForecast: DayForecast[] = [
  {
    day: "Mon",
    date: "Jun 10",
    timestamp: 1717900000,
    high: 20,
    low: 14,
    condition: "Partly Cloudy",
    icon: "cloud",
    precipitation: 10,
    humidity: 70,
    windSpeed: 12,
    description: "partly cloudy",
  },
  {
    day: "Tue",
    date: "Jun 11",
    timestamp: 1717986400,
    high: 22,
    low: 15,
    condition: "Sunny",
    icon: "sun",
    precipitation: 5,
    humidity: 65,
    windSpeed: 10,
    description: "clear sky",
  },
  {
    day: "Wed",
    date: "Jun 12",
    timestamp: 1718072800,
    high: 19,
    low: 13,
    condition: "Rainy",
    icon: "cloud-rain",
    precipitation: 60,
    humidity: 80,
    windSpeed: 15,
    description: "light rain",
  },
  {
    day: "Thu",
    date: "Jun 13",
    timestamp: 1718159200,
    high: 21,
    low: 14,
    condition: "Partly Cloudy",
    icon: "cloud",
    precipitation: 20,
    humidity: 72,
    windSpeed: 12,
    description: "partly cloudy",
  },
  {
    day: "Fri",
    date: "Jun 14",
    timestamp: 1718245600,
    high: 23,
    low: 16,
    condition: "Sunny",
    icon: "sun",
    precipitation: 0,
    humidity: 60,
    windSpeed: 8,
    description: "clear sky",
  },
  {
    day: "Sat",
    date: "Jun 15",
    timestamp: 1718332000,
    high: 24,
    low: 17,
    condition: "Sunny",
    icon: "sun",
    precipitation: 0,
    humidity: 55,
    windSpeed: 7,
    description: "clear sky",
  },
  {
    day: "Sun",
    date: "Jun 16",
    timestamp: 1718418400,
    high: 22,
    low: 15,
    condition: "Partly Cloudy",
    icon: "cloud",
    precipitation: 15,
    humidity: 68,
    windSpeed: 10,
    description: "partly cloudy",
  },
];

export const mockCities: City[] = [
  {
    id: "1",
    name: "London",
    country: "GB",
    lat: 51.5074,
    lon: -0.1278,
    temperature: 15,
  },
  {
    id: "2",
    name: "New York",
    country: "US",
    lat: 40.7128,
    lon: -74.006,
    temperature: 22,
  },
  {
    id: "3",
    name: "Tokyo",
    country: "JP",
    lat: 35.6762,
    lon: 139.6503,
    temperature: 28,
  },
  {
    id: "4",
    name: "Sydney",
    country: "AU",
    lat: -33.8688,
    lon: 151.2093,
    temperature: 18,
  },
  {
    id: "5",
    name: "Paris",
    country: "FR",
    lat: 48.8566,
    lon: 2.3522,
    temperature: 16,
  },
];

export function getMockWeather(cityName: string): WeatherData | null {
  // Try exact lowercase match first
  let key = cityName.toLowerCase();
  if (mockWeatherData[key]) {
    return mockWeatherData[key];
  }
  
  // Try without spaces (for "New York" -> "newyork")
  key = cityName.toLowerCase().replace(/\s+/g, '');
  if (mockWeatherData[key]) {
    return mockWeatherData[key];
  }
  
  // Try partial match (first word only)
  const firstWord = cityName.toLowerCase().split(/\s+/)[0];
  if (mockWeatherData[firstWord]) {
    return mockWeatherData[firstWord];
  }
  
  // Fallback to London if city not found
  console.log(`Mock data not found for ${cityName}, using London as fallback`);
  return mockWeatherData['london'] || null;
}

export function searchMockCities(query: string): City[] {
  const q = query.toLowerCase();
  return mockCities.filter(
    (city) =>
      city.name.toLowerCase().includes(q) ||
      city.country.toLowerCase().includes(q)
  );
}
