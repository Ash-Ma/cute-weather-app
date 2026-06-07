import { ScrollView, Text, View, Pressable, FlatList } from "react-native";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { MaterialIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";

interface DayForecast {
  day: string;
  date: string;
  high: number;
  low: number;
  condition: string;
  icon: string;
  precipitation: number;
  humidity: number;
  windSpeed: number;
}

interface HourlyBreakdown {
  time: string;
  temperature: number;
  condition: string;
  icon: string;
  humidity: number;
  windSpeed: number;
}

// Mock 7-day forecast data
const mock7DayForecast: DayForecast[] = [
  {
    day: "Mon",
    date: "Jun 7",
    high: 75,
    low: 62,
    condition: "Sunny",
    icon: "sun",
    precipitation: 0,
    humidity: 60,
    windSpeed: 10,
  },
  {
    day: "Tue",
    date: "Jun 8",
    high: 73,
    low: 61,
    condition: "Partly Cloudy",
    icon: "cloud",
    precipitation: 10,
    humidity: 65,
    windSpeed: 12,
  },
  {
    day: "Wed",
    date: "Jun 9",
    high: 70,
    low: 59,
    condition: "Rainy",
    icon: "cloud-rain",
    precipitation: 80,
    humidity: 85,
    windSpeed: 15,
  },
  {
    day: "Thu",
    date: "Jun 10",
    high: 68,
    low: 58,
    condition: "Rainy",
    icon: "cloud-rain",
    precipitation: 70,
    humidity: 80,
    windSpeed: 14,
  },
  {
    day: "Fri",
    date: "Jun 11",
    high: 72,
    low: 60,
    condition: "Cloudy",
    icon: "cloud",
    precipitation: 20,
    humidity: 70,
    windSpeed: 11,
  },
  {
    day: "Sat",
    date: "Jun 12",
    high: 76,
    low: 63,
    condition: "Sunny",
    icon: "sun",
    precipitation: 5,
    humidity: 55,
    windSpeed: 9,
  },
  {
    day: "Sun",
    date: "Jun 13",
    high: 78,
    low: 65,
    condition: "Sunny",
    icon: "sun",
    precipitation: 0,
    humidity: 50,
    windSpeed: 8,
  },
];

// Mock hourly breakdown for a selected day
const mockHourlyBreakdown: HourlyBreakdown[] = [
  { time: "12 AM", temperature: 62, condition: "Clear", icon: "moon", humidity: 70, windSpeed: 8 },
  { time: "3 AM", temperature: 60, condition: "Clear", icon: "moon", humidity: 75, windSpeed: 7 },
  { time: "6 AM", temperature: 58, condition: "Clear", icon: "moon", humidity: 80, windSpeed: 6 },
  { time: "9 AM", temperature: 65, condition: "Sunny", icon: "sun", humidity: 65, windSpeed: 8 },
  { time: "12 PM", temperature: 72, condition: "Sunny", icon: "sun", humidity: 55, windSpeed: 10 },
  { time: "3 PM", temperature: 75, condition: "Sunny", icon: "sun", humidity: 50, windSpeed: 11 },
  { time: "6 PM", temperature: 70, condition: "Partly Cloudy", icon: "cloud", humidity: 60, windSpeed: 10 },
  { time: "9 PM", temperature: 65, condition: "Cloudy", icon: "cloud", humidity: 70, windSpeed: 9 },
];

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

function DayForecastCard({ item, onPress }: { item: DayForecast; onPress: () => void }) {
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
            <Text className="text-sm font-semibold text-foreground">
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

function HourlyBreakdownItem({ item }: { item: HourlyBreakdown }) {
  const colors = useColors();

  return (
    <View className="bg-surface rounded-xl p-3 mr-3 border border-border min-w-24">
      <Text className="text-xs text-muted text-center mb-2">{item.time}</Text>
      <View className="items-center gap-1">
        <WeatherIcon icon={item.icon} size={28} />
        <Text className="text-sm font-bold text-foreground">{item.temperature}°</Text>
        <Text className="text-xs text-muted text-center">{item.condition}</Text>
      </View>
    </View>
  );
}

export default function ForecastScreen() {
  const colors = useColors();
  const [selectedDay, setSelectedDay] = useState<DayForecast | null>(null);

  const handleDaySelect = (day: DayForecast) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedDay(selectedDay?.day === day.day ? null : day);
  };

  return (
    <ScreenContainer className="bg-background">
      {/* Header */}
      <View className="px-6 pt-4 pb-4 border-b border-border">
        <Text className="text-2xl font-bold text-foreground">7-Day Forecast</Text>
        <Text className="text-xs text-muted mt-1">San Francisco, USA</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 py-4 pb-8 gap-4">
          {/* 7-Day Forecast List */}
          {mock7DayForecast.map((day) => (
            <View key={day.day}>
              <DayForecastCard
                item={day}
                onPress={() => handleDaySelect(day)}
              />

              {/* Hourly Breakdown (shown when day is selected) */}
              {selectedDay?.day === day.day && (
                <View className="bg-gradient-to-r from-accent to-secondary rounded-2xl p-4 mb-3">
                  <Text className="text-sm font-bold text-white mb-3">
                    Hourly Breakdown - {day.day}
                  </Text>
                  <FlatList
                    data={mockHourlyBreakdown}
                    renderItem={({ item }) => <HourlyBreakdownItem item={item} />}
                    keyExtractor={(item) => item.time}
                    horizontal
                    scrollEventThrottle={16}
                    showsHorizontalScrollIndicator={false}
                  />
                </View>
              )}
            </View>
          ))}

          {/* Info Card */}
          <View className="bg-surface rounded-2xl p-4 border border-border mt-4">
            <Text className="text-sm font-semibold text-foreground mb-2">
              💡 Tip
            </Text>
            <Text className="text-xs text-muted leading-relaxed">
              Tap on any day to see the hourly breakdown and detailed weather conditions for that day.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
