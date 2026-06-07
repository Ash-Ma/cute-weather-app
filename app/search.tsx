import { ScrollView, Text, View, TextInput, TouchableOpacity, FlatList, Pressable, ActivityIndicator } from "react-native";
import { useState, useEffect } from "react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { MaterialIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";
import { useWeather } from "@/lib/context/weather-context";
import { searchCities } from "@/lib/services/weather-service";
import AsyncStorage from "@react-native-async-storage/async-storage";

function CityCard({ city, onPress }: { city: any; onPress: () => void }) {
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
      <View className="bg-surface rounded-xl p-4 border border-border mb-2 flex-row justify-between items-center">
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground">{city.name}</Text>
          <Text className="text-xs text-muted">{city.country}</Text>
        </View>
        {city.temperature !== undefined && (
          <View className="items-center">
            <MaterialIcons name="wb-sunny" size={20} color="#FFE66D" />
            <Text className="text-sm font-bold text-foreground">{city.temperature}°</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

export default function SearchScreen() {
  const colors = useColors();
  const router = useRouter();
  const { setSelectedCity } = useWeather();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [recentCities, setRecentCities] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Load recent cities on mount
  useEffect(() => {
    const loadRecentCities = async () => {
      try {
        const recent = await AsyncStorage.getItem("recentCities");
        if (recent) {
          setRecentCities(JSON.parse(recent));
        }
      } catch (err) {
        console.error("Error loading recent cities:", err);
      }
    };
    loadRecentCities();
  }, []);

  const handleSearch = async (text: string) => {
    setSearchQuery(text);
    if (text.trim().length > 1) {
      setIsSearching(true);
      try {
        const results = await searchCities(text);
        setSearchResults(results);
      } catch (err) {
        console.error("Error searching cities:", err);
      } finally {
        setIsSearching(false);
      }
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  };

  const handleCitySelect = async (city: any) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Add to recent cities
    const updatedRecent = [
      { name: city.name, country: city.country, temperature: city.temperature },
      ...recentCities.filter((c) => c.name !== city.name),
    ].slice(0, 5);

    try {
      await AsyncStorage.setItem("recentCities", JSON.stringify(updatedRecent));
    } catch (err) {
      console.error("Error saving recent city:", err);
    }

    // Set selected city and navigate back
    setSelectedCity(city.name);
    router.back();
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
  };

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
        <Text className="text-2xl font-bold text-foreground">Search Cities</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 py-4 pb-8 gap-4">
          {/* Search Input */}
          <View className="bg-surface rounded-full px-4 py-3 border border-border flex-row items-center gap-2">
            <MaterialIcons name="search" size={20} color={colors.muted} />
            <TextInput
              placeholder="Search cities..."
              placeholderTextColor={colors.muted}
              value={searchQuery}
              onChangeText={handleSearch}
              className="flex-1 text-base text-foreground"
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={handleClearSearch}>
                <MaterialIcons name="close" size={20} color={colors.muted} />
              </Pressable>
            )}
          </View>

          {/* Search Results or Recent Cities */}
          {searchQuery.length > 0 ? (
            <View className="gap-3">
              <Text className="text-sm font-semibold text-muted">
                {isSearching ? "Searching..." : `${searchResults.length} results found`}
              </Text>
              {isSearching ? (
                <View className="items-center py-8">
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
              ) : searchResults.length > 0 ? (
                searchResults.map((city, index) => (
                  <CityCard
                    key={`${city.name}-${index}`}
                    city={city}
                    onPress={() => handleCitySelect(city)}
                  />
                ))
              ) : (
                <View className="items-center gap-2 py-8">
                  <MaterialIcons name="location-off" size={40} color={colors.muted} />
                  <Text className="text-base text-muted">No cities found</Text>
                  <Text className="text-xs text-muted text-center">
                    Try searching with a different name or country
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <View className="gap-4">
              {/* Recent Cities */}
              {recentCities.length > 0 && (
                <View className="gap-3">
                  <Text className="text-lg font-bold text-foreground">Recent Cities</Text>
                  {recentCities.map((city, index) => (
                    <CityCard
                      key={`recent-${index}`}
                      city={city}
                      onPress={() => handleCitySelect(city)}
                    />
                  ))}
                </View>
              )}

              {/* Popular Cities */}
              <View className="gap-3">
                <Text className="text-lg font-bold text-foreground">Popular Cities</Text>
                <Text className="text-xs text-muted">
                  Start typing to search for any city worldwide
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
