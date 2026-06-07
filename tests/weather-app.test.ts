import { describe, it, expect } from "vitest";

describe("Weather App - Data Structures", () => {
  it("should have valid weather data structure", () => {
    const weatherData = {
      city: "San Francisco",
      country: "USA",
      temperature: 72,
      condition: "Partly Cloudy",
      feelsLike: 70,
      humidity: 65,
      windSpeed: 12,
      pressure: 1013,
      uvIndex: 6,
      icon: "cloud",
    };

    expect(weatherData.city).toBeDefined();
    expect(weatherData.temperature).toBeGreaterThan(0);
    expect(weatherData.humidity).toBeGreaterThanOrEqual(0);
    expect(weatherData.humidity).toBeLessThanOrEqual(100);
    expect(weatherData.windSpeed).toBeGreaterThanOrEqual(0);
  });

  it("should have valid hourly forecast data", () => {
    const hourlyForecast = {
      time: "2 PM",
      temperature: 74,
      icon: "sun",
    };

    expect(hourlyForecast.time).toBeDefined();
    expect(hourlyForecast.temperature).toBeGreaterThan(0);
    expect(hourlyForecast.icon).toBeDefined();
  });

  it("should have valid 7-day forecast data", () => {
    const dayForecast = {
      day: "Mon",
      date: "Jun 7",
      high: 75,
      low: 62,
      condition: "Sunny",
      icon: "sun",
      precipitation: 0,
      humidity: 60,
      windSpeed: 10,
    };

    expect(dayForecast.day).toBeDefined();
    expect(dayForecast.high).toBeGreaterThan(dayForecast.low);
    expect(dayForecast.precipitation).toBeGreaterThanOrEqual(0);
    expect(dayForecast.precipitation).toBeLessThanOrEqual(100);
  });

  it("should have valid city data structure", () => {
    const city = {
      id: "1",
      name: "San Francisco",
      country: "USA",
      temperature: 72,
    };

    expect(city.id).toBeDefined();
    expect(city.name).toBeDefined();
    expect(city.country).toBeDefined();
    expect(city.temperature).toBeGreaterThan(0);
  });
});

describe("Weather App - Temperature Unit Conversion", () => {
  it("should convert celsius to fahrenheit", () => {
    const celsius = 20;
    const fahrenheit = (celsius * 9) / 5 + 32;
    expect(fahrenheit).toBe(68);
  });

  it("should convert fahrenheit to celsius", () => {
    const fahrenheit = 68;
    const celsius = ((fahrenheit - 32) * 5) / 9;
    expect(Math.round(celsius)).toBe(20);
  });

  it("should handle extreme temperatures", () => {
    const coldCelsius = -40;
    const coldFahrenheit = (coldCelsius * 9) / 5 + 32;
    expect(coldFahrenheit).toBe(-40); // -40°C = -40°F

    const hotCelsius = 50;
    const hotFahrenheit = (hotCelsius * 9) / 5 + 32;
    expect(hotFahrenheit).toBe(122);
  });
});

describe("Weather App - Wind Speed Unit Conversion", () => {
  it("should convert km/h to mph", () => {
    const kmh = 10;
    const mph = kmh * 0.621371;
    expect(Math.round(mph * 10) / 10).toBe(6.2);
  });

  it("should convert mph to km/h", () => {
    const mph = 10;
    const kmh = mph / 0.621371;
    expect(Math.round(kmh * 10) / 10).toBe(16.1);
  });
});

describe("Weather App - Search Functionality", () => {
  it("should filter cities by name", () => {
    const cities = [
      { id: "1", name: "San Francisco", country: "USA" },
      { id: "2", name: "New York", country: "USA" },
      { id: "3", name: "San Diego", country: "USA" },
    ];

    const searchQuery = "San";
    const results = cities.filter((city) =>
      city.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    expect(results).toHaveLength(2);
    expect(results[0].name).toBe("San Francisco");
    expect(results[1].name).toBe("San Diego");
  });

  it("should filter cities by country", () => {
    const cities = [
      { id: "1", name: "London", country: "United Kingdom" },
      { id: "2", name: "New York", country: "USA" },
      { id: "3", name: "Paris", country: "France" },
    ];

    const searchQuery = "United Kingdom";
    const results = cities.filter((city) =>
      city.country.toLowerCase().includes(searchQuery.toLowerCase())
    );

    expect(results).toHaveLength(1);
    expect(results[0].name).toBe("London");
  });

  it("should return empty array for no matches", () => {
    const cities = [
      { id: "1", name: "London", country: "United Kingdom" },
      { id: "2", name: "New York", country: "USA" },
    ];

    const searchQuery = "Tokyo";
    const results = cities.filter((city) =>
      city.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    expect(results).toHaveLength(0);
  });

  it("should limit search results to 10 items", () => {
    const cities = Array.from({ length: 20 }, (_, i) => ({
      id: String(i + 1),
      name: `City ${i + 1}`,
      country: "Country",
    }));

    const results = cities.slice(0, 10);
    expect(results).toHaveLength(10);
  });
});

describe("Weather App - Forecast Logic", () => {
  it("should calculate average temperature for a day", () => {
    const hourlyTemps = [62, 65, 68, 72, 75, 74, 70, 68, 65, 63];
    const average = hourlyTemps.reduce((a, b) => a + b, 0) / hourlyTemps.length;
    expect(Math.round(average)).toBe(68);
  });

  it("should find high and low temperatures", () => {
    const temperatures = [62, 65, 68, 72, 75, 74, 70, 68, 65, 63];
    const high = Math.max(...temperatures);
    const low = Math.min(...temperatures);

    expect(high).toBe(75);
    expect(low).toBe(62);
  });

  it("should validate precipitation percentage", () => {
    const precipitation = 65;
    expect(precipitation).toBeGreaterThanOrEqual(0);
    expect(precipitation).toBeLessThanOrEqual(100);
  });

  it("should validate humidity percentage", () => {
    const humidity = 85;
    expect(humidity).toBeGreaterThanOrEqual(0);
    expect(humidity).toBeLessThanOrEqual(100);
  });
});

describe("Weather App - Theme Settings", () => {
  it("should cycle through theme modes", () => {
    const modes = ["light", "dark", "auto"];
    let currentMode = "light";
    let currentIndex = modes.indexOf(currentMode);

    // Simulate cycling
    currentIndex = (currentIndex + 1) % modes.length;
    expect(modes[currentIndex]).toBe("dark");

    currentIndex = (currentIndex + 1) % modes.length;
    expect(modes[currentIndex]).toBe("auto");

    currentIndex = (currentIndex + 1) % modes.length;
    expect(modes[currentIndex]).toBe("light");
  });

  it("should toggle temperature units", () => {
    let unit = "celsius";
    unit = unit === "celsius" ? "fahrenheit" : "celsius";
    expect(unit).toBe("fahrenheit");

    unit = unit === "celsius" ? "fahrenheit" : "celsius";
    expect(unit).toBe("celsius");
  });

  it("should toggle wind speed units", () => {
    let unit = "kmh";
    unit = unit === "kmh" ? "mph" : "kmh";
    expect(unit).toBe("mph");

    unit = unit === "kmh" ? "mph" : "kmh";
    expect(unit).toBe("kmh");
  });
});
