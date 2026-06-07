import { ScrollView, Text, View, Switch, Pressable } from "react-native";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { MaterialIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";

type TemperatureUnit = "celsius" | "fahrenheit";
type WindSpeedUnit = "kmh" | "mph";
type ThemeMode = "light" | "dark" | "auto";

export default function SettingsScreen() {
  const colors = useColors();
  const router = useRouter();
  const colorScheme = useColorScheme();

  const [temperatureUnit, setTemperatureUnit] = useState<TemperatureUnit>("celsius");
  const [windSpeedUnit, setWindSpeedUnit] = useState<WindSpeedUnit>("kmh");
  const [themeMode, setThemeMode] = useState<ThemeMode>("auto");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleTemperatureToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTemperatureUnit(temperatureUnit === "celsius" ? "fahrenheit" : "celsius");
  };

  const handleWindSpeedToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setWindSpeedUnit(windSpeedUnit === "kmh" ? "mph" : "kmh");
  };

  const handleThemeToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const modes: ThemeMode[] = ["light", "dark", "auto"];
    const currentIndex = modes.indexOf(themeMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setThemeMode(modes[nextIndex]);
  };

  const handleNotificationsToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setNotificationsEnabled(!notificationsEnabled);
  };

  function SettingRow({
    icon,
    label,
    value,
    onPress,
    isToggle = false,
  }: {
    icon: string;
    label: string;
    value: string;
    onPress: () => void;
    isToggle?: boolean;
  }) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          {
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <View className="bg-surface rounded-xl p-4 border border-border mb-2 flex-row justify-between items-center">
          <View className="flex-row items-center gap-3 flex-1">
            <MaterialIcons name={icon as any} size={24} color={colors.primary} />
            <View className="flex-1">
              <Text className="text-base font-semibold text-foreground">{label}</Text>
              {!isToggle && (
                <Text className="text-xs text-muted mt-1">{value}</Text>
              )}
            </View>
          </View>
          {isToggle ? (
            <Switch
              value={value === "On"}
              onValueChange={onPress}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          ) : (
            <MaterialIcons name="chevron-right" size={24} color={colors.muted} />
          )}
        </View>
      </Pressable>
    );
  }

  return (
    <ScreenContainer className="bg-background">
      {/* Header */}
      <View className="px-6 pt-4 pb-4 border-b border-border flex-row items-center gap-3">
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            {
              opacity: pressed ? 0.6 : 1,
            },
          ]}
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>
        <Text className="text-2xl font-bold text-foreground">Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 py-4 pb-8 gap-6">
          {/* Units Section */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Units</Text>
            <SettingRow
              icon="thermometer"
              label="Temperature"
              value={temperatureUnit === "celsius" ? "Celsius (°C)" : "Fahrenheit (°F)"}
              onPress={handleTemperatureToggle}
            />
            <SettingRow
              icon="air"
              label="Wind Speed"
              value={windSpeedUnit === "kmh" ? "Kilometers/hour" : "Miles/hour"}
              onPress={handleWindSpeedToggle}
            />
          </View>

          {/* Display Section */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Display</Text>
            <SettingRow
              icon="palette"
              label="Theme"
              value={
                themeMode === "light"
                  ? "Light"
                  : themeMode === "dark"
                    ? "Dark"
                    : "Auto"
              }
              onPress={handleThemeToggle}
            />
          </View>

          {/* Notifications Section */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Notifications</Text>
            <SettingRow
              icon="notifications"
              label="Weather Alerts"
              value={notificationsEnabled ? "On" : "Off"}
              onPress={handleNotificationsToggle}
              isToggle={true}
            />
          </View>

          {/* About Section */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">About</Text>
            <View className="bg-surface rounded-xl p-4 border border-border">
              <View className="gap-3">
                <View className="flex-row justify-between items-center pb-3 border-b border-border">
                  <Text className="text-sm text-muted">App Version</Text>
                  <Text className="text-sm font-semibold text-foreground">1.0.0</Text>
                </View>
                <View className="flex-row justify-between items-center pb-3 border-b border-border">
                  <Text className="text-sm text-muted">Build Number</Text>
                  <Text className="text-sm font-semibold text-foreground">1</Text>
                </View>
                <View className="flex-row justify-between items-center">
                  <Text className="text-sm text-muted">Last Updated</Text>
                  <Text className="text-sm font-semibold text-foreground">Today</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Links Section */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Legal</Text>
            <Pressable
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <View className="bg-surface rounded-xl p-4 border border-border flex-row justify-between items-center">
                <Text className="text-base font-semibold text-foreground">Privacy Policy</Text>
                <MaterialIcons name="open-in-new" size={20} color={colors.muted} />
              </View>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <View className="bg-surface rounded-xl p-4 border border-border flex-row justify-between items-center">
                <Text className="text-base font-semibold text-foreground">Terms of Service</Text>
                <MaterialIcons name="open-in-new" size={20} color={colors.muted} />
              </View>
            </Pressable>
          </View>

          {/* Footer */}
          <View className="items-center py-4">
            <Text className="text-xs text-muted">Weather Buddy v1.0.0</Text>
            <Text className="text-xs text-muted mt-1">Made with ❤️</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
