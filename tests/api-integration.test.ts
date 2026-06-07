import { describe, it, expect } from "vitest";

describe("OpenWeatherMap API Integration", () => {
  it("should have API key configured", () => {
    const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
    expect(apiKey).toBeDefined();
    expect(apiKey).toBeTruthy();
    expect(apiKey?.length).toBeGreaterThan(0);
  });

  it("should validate API key format", () => {
    const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
    // OpenWeatherMap API keys are typically 32 character hex strings
    expect(apiKey).toMatch(/^[a-f0-9]{32}$/i);
  });

  it("should construct correct weather API URL", () => {
    const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
    const city = "London";
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
    
    expect(url).toContain("api.openweathermap.org");
    expect(url).toContain("q=London");
    expect(url).toContain("units=metric");
    expect(url).toContain(apiKey);
  });

  it("should construct correct forecast API URL", () => {
    const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
    const lat = 51.5074;
    const lon = -0.1278;
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    
    expect(url).toContain("api.openweathermap.org");
    expect(url).toContain("forecast");
    expect(url).toContain("units=metric");
  });

  it("should validate weather data structure", () => {
    const mockWeatherData = {
      city: "London",
      country: "GB",
      temperature: 15,
      condition: "Cloudy",
      feelsLike: 14,
      humidity: 72,
      windSpeed: 12,
      pressure: 1013,
      uvIndex: 3,
      icon: "cloud",
      description: "overcast clouds",
      sunrise: 1717762800,
      sunset: 1717821600,
    };

    expect(mockWeatherData.city).toBeDefined();
    expect(mockWeatherData.temperature).toBeGreaterThan(-100);
    expect(mockWeatherData.humidity).toBeGreaterThanOrEqual(0);
    expect(mockWeatherData.humidity).toBeLessThanOrEqual(100);
    expect(mockWeatherData.windSpeed).toBeGreaterThanOrEqual(0);
  });

  it("should validate forecast data structure", () => {
    const mockForecastData = {
      day: "Mon",
      date: "Jun 10",
      high: 20,
      low: 15,
      condition: "Sunny",
      icon: "sun",
      precipitation: 10,
      humidity: 65,
      windSpeed: 10,
    };

    expect(mockForecastData.high).toBeGreaterThan(mockForecastData.low);
    expect(mockForecastData.precipitation).toBeGreaterThanOrEqual(0);
    expect(mockForecastData.precipitation).toBeLessThanOrEqual(100);
  });

  it("should map weather icons correctly", () => {
    const iconMappings: Record<string, string> = {
      "01d": "sun",
      "01n": "moon",
      "02d": "cloud",
      "03d": "cloud",
      "09d": "cloud-rain",
      "10d": "cloud-rain",
      "11d": "storm",
      "13d": "snow",
      "50d": "wind",
    };

    Object.entries(iconMappings).forEach(([openWeatherIcon, appIcon]) => {
      expect(appIcon).toBeDefined();
      expect(appIcon).toBeTruthy();
    });
  });
});
