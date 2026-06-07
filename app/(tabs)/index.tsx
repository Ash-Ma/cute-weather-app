import { ScrollView, Text, View, TouchableOpacity, FlatList, Pressable, ActivityIndicator } from "react-native";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { MaterialIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";
import { useWeather } from "@/lib/context/weather-context";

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

function HourlyForecastItem({ item }: { item: any }) {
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
  const { currentWeather, hourlyForecast, isLoading, error, refreshWeather } = useWeather();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await refreshWeather();
    setIsRefreshing(false);
  };

  const handleSearch = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/search");
  };

  const handleSettings = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/settings");
  };

  if (isLoading && !currentWeather) {
    return (
      <ScreenContainer className="bg-background items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-muted mt-4">Loading weather...</Text>
      </ScreenContainer>
    );
  }

  if (error && !currentWeather) {
    return (
      <ScreenContainer className="bg-background items-center justify-center p-6">
        <MaterialIcons name="error-outline" size={48} color={colors.error} />
        <Text className="text-foreground font-bold text-lg mt-4 text-center">
          {error}
        </Text>
        <Pressable
          onPress={handleSearch}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
        >
          <View className="bg-primary rounded-full py-3 px-6 items-center mt-6">
            <Text className="text-white font-semibold">Try Another City</Text>
          </View>
        </Pressable>
      </ScreenContainer>
    );
  }

  if (!currentWeather) {
    return (
      <ScreenContainer className="bg-background items-center justify-center">
        <Text className="text-muted">No weather data available</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="bg-background">
      {/* Header */}
      <View className="flex-row justify-between items-center px-6 pt-4 pb-2">
        <View>
          <Text className="text-2xl font-bold text-foreground">
            {currentWeather.city}
          </Text>
          <Text className="text-xs text-muted">{currentWeather.country}</Text>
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
            <WeatherIcon icon={currentWeather.icon} size={100} />
            <Text className="text-6xl font-bold text-white">
              {currentWeather.temperature}°
            </Text>
            <Text className="text-xl text-white font-semibold capitalize">
              {currentWeather.condition}
            </Text>
            <Text className="text-sm text-white opacity-90">
              Feels like {currentWeather.feelsLike}°
            </Text>
          </View>

          {/* Hourly Forecast */}
          {hourlyForecast.length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground px-2">
                Hourly Forecast
              </Text>
              <View className="bg-surface rounded-2xl p-3 border border-border">
                <FlatList
                  data={hourlyForecast}
                  renderItem={({ item }) => <HourlyForecastItem item={item} />}
                  keyExtractor={(item) => item.time}
                  horizontal
                  scrollEventThrottle={16}
                  showsHorizontalScrollIndicator={false}
                />
              </View>
            </View>
          )}

          {/* Current Conditions Grid */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground px-2">
              Current Conditions
            </Text>
            <View className="gap-3">
              <View className="flex-row gap-3">
                <ConditionCard
                  label="Feels Like"
                  value={currentWeather.feelsLike}
                  unit="°"
                  icon="thermometer"
                />
                <ConditionCard
                  label="Humidity"
                  value={currentWeather.humidity}
                  unit="%"
                  icon="opacity"
                />
              </View>
              <View className="flex-row gap-3">
                <ConditionCard
                  label="Wind Speed"
                  value={currentWeather.windSpeed}
                  unit=" km/h"
                  icon="air"
                />
                <ConditionCard
                  label="Pressure"
                  value={currentWeather.pressure}
                  unit=" mb"
                  icon="compress"
                />
              </View>
            </View>
          </View>

          {/* Refresh Button */}
          <Pressable
            onPress={handleRefresh}
            disabled={isRefreshing}
            style={({ pressed }) => [
              {
                opacity: pressed || isRefreshing ? 0.8 : 1,
              },
            ]}
          >
            <View className="bg-primary rounded-full py-3 px-6 items-center flex-row justify-center gap-2">
              {isRefreshing ? (
                <>
                  <ActivityIndicator size="small" color="white" />
                  <Text className="text-white font-semibold">Updating...</Text>
                </>
              ) : (
                <Text className="text-white font-semibold">Refresh</Text>
              )}
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
