import { ScrollView, Text, View, Pressable, FlatList, ActivityIndicator } from "react-native";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { MaterialIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";
import { useWeather } from "@/lib/context/weather-context";

function WeatherIcon({ icon, size = 40 }: { icon: string; size?: number }) {
  const iconMap: Record<string, string> = {
    sun: "wb-sunny",
    cloud: "wb-cloudy",
    "cloud-rain": "grain",
    rain: "opacity",
    snow: "ac-unit",
    storm: "flash-on",
    moon: "nights-stay",
  };

  const iconName = iconMap[icon] || "wb-sunny";
  const iconColor = icon === "sun" || icon === "moon" ? "#FFE66D" : "#4ECDC4";

  return (
    <MaterialIcons name={iconName as any} size={size} color={iconColor} />
  );
}

function DayForecastCard({ item, onPress, isExpanded }: { item: any; onPress: () => void; isExpanded: boolean }) {
  const colors = useColors();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View className="bg-surface rounded-2xl p-4 border border-border mb-3">
        <View className="flex-row justify-between items-center mb-3">
          <View>
            <Text className="text-lg font-bold text-foreground">{item.day}</Text>
            <Text className="text-xs text-muted">{item.date}</Text>
          </View>
          <WeatherIcon icon={item.icon} size={40} />
        </View>

        <View className="gap-2">
          <View className="flex-row justify-between items-center">
            <Text className="text-sm font-semibold text-foreground capitalize">
              {item.condition}
            </Text>
            <View className="flex-row gap-2">
              <Text className="text-sm font-bold text-primary">{item.high}°</Text>
              <Text className="text-sm text-muted">{item.low}°</Text>
            </View>
          </View>

          <View className="flex-row justify-between pt-2 border-t border-border">
            <View className="flex-1 items-center">
              <MaterialIcons name="opacity" size={16} color={colors.muted} />
              <Text className="text-xs text-muted mt-1">{item.precipitation}%</Text>
            </View>
            <View className="flex-1 items-center">
              <MaterialIcons name="air" size={16} color={colors.muted} />
              <Text className="text-xs text-muted mt-1">{item.windSpeed} km/h</Text>
            </View>
            <View className="flex-1 items-center">
              <MaterialIcons name="opacity" size={16} color={colors.muted} />
              <Text className="text-xs text-muted mt-1">{item.humidity}%</Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function HourlyBreakdownItem({ item }: { item: any }) {
  const colors = useColors();

  return (
    <View className="bg-surface rounded-xl p-3 mr-3 border border-border min-w-24">
      <Text className="text-xs text-muted text-center mb-2">{item.time}</Text>
      <View className="items-center gap-1">
        <WeatherIcon icon={item.icon} size={28} />
        <Text className="text-sm font-bold text-foreground">{item.temperature}°</Text>
        <Text className="text-xs text-muted text-center capitalize">{item.condition}</Text>
      </View>
    </View>
  );
}

export default function ForecastScreen() {
  const colors = useColors();
  const { currentWeather, dailyForecast, hourlyForecast, isLoading } = useWeather();
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(null);

  const handleDaySelect = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedDayIndex(selectedDayIndex === index ? null : index);
  };

  if (isLoading && dailyForecast.length === 0) {
    return (
      <ScreenContainer className="bg-background items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-muted mt-4">Loading forecast...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="bg-background">
      {/* Header */}
      <View className="px-6 pt-4 pb-4 border-b border-border">
        <Text className="text-2xl font-bold text-foreground">7-Day Forecast</Text>
        {currentWeather && (
          <Text className="text-xs text-muted mt-1">
            {currentWeather.city}, {currentWeather.country}
          </Text>
        )}
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 py-4 pb-8 gap-4">
          {/* 7-Day Forecast List */}
          {dailyForecast.length > 0 ? (
            dailyForecast.map((day, index) => (
              <View key={index}>
                <DayForecastCard
                  item={day}
                  onPress={() => handleDaySelect(index)}
                  isExpanded={selectedDayIndex === index}
                />

                {/* Hourly Breakdown (shown when day is selected) */}
                {selectedDayIndex === index && hourlyForecast.length > 0 && (
                  <View className="bg-gradient-to-r from-accent to-secondary rounded-2xl p-4 mb-3">
                    <Text className="text-sm font-bold text-white mb-3">
                      Hourly Breakdown - {day.day}
                    </Text>
                    <FlatList
                      data={hourlyForecast}
                      renderItem={({ item }) => <HourlyBreakdownItem item={item} />}
                      keyExtractor={(item) => item.time}
                      horizontal
                      scrollEventThrottle={16}
                      showsHorizontalScrollIndicator={false}
                    />
                  </View>
                )}
              </View>
            ))
          ) : (
            <View className="items-center py-8">
              <MaterialIcons name="cloud-off" size={48} color={colors.muted} />
              <Text className="text-foreground font-bold text-lg mt-4">
                No forecast available
              </Text>
              <Text className="text-xs text-muted text-center mt-2">
                Try searching for a different city
              </Text>
            </View>
          )}

          {/* Info Card */}
          {dailyForecast.length > 0 && (
            <View className="bg-surface rounded-2xl p-4 border border-border mt-4">
              <Text className="text-sm font-semibold text-foreground mb-2">
                💡 Tip
              </Text>
              <Text className="text-xs text-muted leading-relaxed">
                Tap on any day to see the hourly breakdown and detailed weather conditions for that day.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
