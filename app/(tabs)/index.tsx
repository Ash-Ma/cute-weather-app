import { ScrollView, Text, View, TouchableOpacity, FlatList, Pressable } from "react-native";
import { useState, useEffect } from "react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { MaterialIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";

interface WeatherData {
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
}

interface HourlyForecast {
  time: string;
  temperature: number;
  icon: string;
}

// Mock weather data - will be replaced with real API calls
const mockWeatherData: WeatherData = {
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

const mockHourlyForecast: HourlyForecast[] = [
  { time: "12 PM", temperature: 72, icon: "cloud" },
  { time: "1 PM", temperature: 73, icon: "cloud" },
  { time: "2 PM", temperature: 74, icon: "sun" },
  { time: "3 PM", temperature: 75, icon: "sun" },
  { time: "4 PM", temperature: 74, icon: "cloud" },
  { time: "5 PM", temperature: 72, icon: "cloud" },
  { time: "6 PM", temperature: 70, icon: "cloud-rain" },
  { time: "7 PM", temperature: 68, icon: "cloud-rain" },
  { time: "8 PM", temperature: 66, icon: "cloud-rain" },
  { time: "9 PM", temperature: 65, icon: "cloud" },
  { time: "10 PM", temperature: 64, icon: "cloud" },
  { time: "11 PM", temperature: 63, icon: "moon" },
];

function WeatherIcon({ icon, size = 120 }: { icon: string; size?: number }) {
  const colors = useColors();

  // Map weather conditions to Material Icons
  const iconMap: Record<string, string> = {
    sun: "wb-sunny",
    cloud: "wb-cloudy",
    "cloud-rain": "grain",
    rain: "opacity",
    snow: "ac-unit",
    storm: "flash-on",
    moon: "nights-stay",
    wind: "air",
  };

  const iconName = iconMap[icon] || "wb-sunny";
  const iconColor = icon === "sun" || icon === "moon" ? "#FFE66D" : "#4ECDC4";

  return (
    <MaterialIcons name={iconName as any} size={size} color={iconColor} />
  );
}

function HourlyForecastItem({ item }: { item: HourlyForecast }) {
  const colors = useColors();

  return (
    <View className="items-center gap-2 px-3">
      <Text className="text-xs text-muted">{item.time}</Text>
      <WeatherIcon icon={item.icon} size={32} />
      <Text className="text-sm font-semibold text-foreground">
        {item.temperature}°
      </Text>
    </View>
  );
}

function ConditionCard({
  label,
  value,
  unit,
  icon,
}: {
  label: string;
  value: number | string;
  unit: string;
  icon: string;
}) {
  const colors = useColors();

  return (
    <View className="flex-1 bg-surface rounded-2xl p-4 items-center gap-2 border border-border">
      <MaterialIcons name={icon as any} size={24} color={colors.primary} />
      <Text className="text-xs text-muted text-center">{label}</Text>
      <Text className="text-lg font-bold text-foreground">
        {value}
        <Text className="text-xs">{unit}</Text>
      </Text>
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const [weather, setWeather] = useState<WeatherData>(mockWeatherData);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Simulate API call
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };

  const handleSearch = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/search");
  };

  const handleSettings = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/settings");
  };

  return (
    <ScreenContainer className="bg-background">
      {/* Header */}
      <View className="flex-row justify-between items-center px-6 pt-4 pb-2">
        <View>
          <Text className="text-2xl font-bold text-foreground">
            {weather.city}
          </Text>
          <Text className="text-xs text-muted">{weather.country}</Text>
        </View>
        <View className="flex-row gap-3">
          <Pressable
            onPress={handleSearch}
            style={({ pressed }) => [
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <MaterialIcons
              name="search"
              size={24}
              color={colors.foreground}
            />
          </Pressable>
          <Pressable
            onPress={handleSettings}
            style={({ pressed }) => [
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <MaterialIcons
              name="settings"
              size={24}
              color={colors.foreground}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 pb-8 gap-6">
          {/* Current Weather Card */}
          <View className="bg-gradient-to-br from-primary to-secondary rounded-3xl p-8 items-center gap-4 shadow-lg">
            <WeatherIcon icon={weather.icon} size={100} />
            <Text className="text-6xl font-bold text-white">
              {weather.temperature}°
            </Text>
            <Text className="text-xl text-white font-semibold">
              {weather.condition}
            </Text>
            <Text className="text-sm text-white opacity-90">
              Feels like {weather.feelsLike}°
            </Text>
          </View>

          {/* Hourly Forecast */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground px-2">
              Hourly Forecast
            </Text>
            <View className="bg-surface rounded-2xl p-3 border border-border">
              <FlatList
                data={mockHourlyForecast}
                renderItem={({ item }) => <HourlyForecastItem item={item} />}
                keyExtractor={(item) => item.time}
                horizontal
                scrollEventThrottle={16}
                showsHorizontalScrollIndicator={false}
              />
            </View>
          </View>

          {/* Current Conditions Grid */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground px-2">
              Current Conditions
            </Text>
            <View className="gap-3">
              <View className="flex-row gap-3">
                <ConditionCard
                  label="Feels Like"
                  value={weather.feelsLike}
                  unit="°"
                  icon="thermometer"
                />
                <ConditionCard
                  label="Humidity"
                  value={weather.humidity}
                  unit="%"
                  icon="opacity"
                />
              </View>
              <View className="flex-row gap-3">
                <ConditionCard
                  label="Wind Speed"
                  value={weather.windSpeed}
                  unit=" km/h"
                  icon="air"
                />
                <ConditionCard
                  label="Pressure"
                  value={weather.pressure}
                  unit=" mb"
                  icon="compress"
                />
              </View>
              <View className="flex-row gap-3">
                <ConditionCard
                  label="UV Index"
                  value={weather.uvIndex}
                  unit=""
                  icon="wb-sunny"
                />
                <View className="flex-1" />
              </View>
            </View>
          </View>

          {/* Refresh Button */}
          <Pressable
            onPress={handleRefresh}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <View className="bg-primary rounded-full py-3 px-6 items-center">
              <Text className="text-white font-semibold">
                {isRefreshing ? "Updating..." : "Refresh"}
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
