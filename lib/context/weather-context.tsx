import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getCurrentWeather,
  getForecast,
  WeatherData,
  DayForecast,
  HourlyForecast,
} from "@/lib/services/weather-service";
import { getMockWeather, mockDailyForecast, mockHourlyForecast } from "@/lib/services/mock-weather";

interface WeatherContextType {
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  currentWeather: WeatherData | null;
  dailyForecast: DayForecast[];
  hourlyForecast: HourlyForecast[];
  isLoading: boolean;
  error: string | null;
  refreshWeather: () => Promise<void>;
}

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

export function WeatherProvider({ children }: { children: ReactNode }) {
  const [selectedCity, setSelectedCity] = useState("London");
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [dailyForecast, setDailyForecast] = useState<DayForecast[]>([]);
  const [hourlyForecast, setHourlyForecast] = useState<HourlyForecast[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load saved city on mount
  useEffect(() => {
    const loadSavedCity = async () => {
      try {
        const saved = await AsyncStorage.getItem("selectedCity");
        if (saved) {
          setSelectedCity(saved);
        }
      } catch (err) {
        console.error("Error loading saved city:", err);
      }
    };
    loadSavedCity();
  }, []);

  // Fetch weather when city changes
  useEffect(() => {
    const fetchWeather = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Save selected city
        await AsyncStorage.setItem("selectedCity", selectedCity);

        // Fetch current weather with retry logic
        let weather = await getCurrentWeather(selectedCity);

        if (!weather) {
          // Retry once if first attempt fails
          await new Promise((resolve) => setTimeout(resolve, 500));
          weather = await getCurrentWeather(selectedCity);
        }

        // Fallback to mock data if API fails
        if (!weather) {
          console.log("Using mock data for:", selectedCity);
          weather = getMockWeather(selectedCity);
        }

        if (!weather) {
          setError("City not found. Please try another search.");
          setCurrentWeather(null);
          setDailyForecast([]);
          setHourlyForecast([]);
          setIsLoading(false);
          return;
        }

        setCurrentWeather(weather);

        // Fetch forecast
        const forecast = await getForecast(selectedCity);
        if (forecast) {
          setDailyForecast(forecast.daily);
          setHourlyForecast(forecast.hourly);
        } else {
          // Use mock forecast data as fallback
          setDailyForecast(mockDailyForecast);
          setHourlyForecast(mockHourlyForecast);
        }

        setError(null);
      } catch (err) {
        console.error("Error fetching weather:", err);
        setError("Failed to fetch weather data. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchWeather();
  }, [selectedCity]);

  const refreshWeather = async () => {
    setIsLoading(true);
    setError(null);

    try {
      let weather = await getCurrentWeather(selectedCity);
      if (!weather) {
        weather = getMockWeather(selectedCity);
      }
      if (weather) {
        setCurrentWeather(weather);
      }

      const forecast = await getForecast(selectedCity);
      if (forecast) {
        setDailyForecast(forecast.daily);
        setHourlyForecast(forecast.hourly);
      } else {
        setDailyForecast(mockDailyForecast);
        setHourlyForecast(mockHourlyForecast);
      }
    } catch (err) {
      console.error("Error refreshing weather:", err);
      setError("Failed to refresh weather data.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <WeatherContext.Provider
      value={{
        selectedCity,
        setSelectedCity,
        currentWeather,
        dailyForecast,
        hourlyForecast,
        isLoading,
        error,
        refreshWeather,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
}

export function useWeather() {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error("useWeather must be used within WeatherProvider");
  }
  return context;
}
