import { ScrollView, Text, View, TextInput, TouchableOpacity, FlatList, Pressable } from "react-native";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { MaterialIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";

interface City {
  id: string;
  name: string;
  country: string;
  temperature?: number;
}

interface RecentCity extends City {
  temperature: number;
}

// Mock cities database
const allCities: City[] = [
  { id: "1", name: "New York", country: "USA" },
  { id: "2", name: "Los Angeles", country: "USA" },
  { id: "3", name: "Chicago", country: "USA" },
  { id: "4", name: "Houston", country: "USA" },
  { id: "5", name: "Phoenix", country: "USA" },
  { id: "6", name: "London", country: "United Kingdom" },
  { id: "7", name: "Paris", country: "France" },
  { id: "8", name: "Tokyo", country: "Japan" },
  { id: "9", name: "Sydney", country: "Australia" },
  { id: "10", name: "Dubai", country: "UAE" },
  { id: "11", name: "Singapore", country: "Singapore" },
  { id: "12", name: "Bangkok", country: "Thailand" },
  { id: "13", name: "Mumbai", country: "India" },
  { id: "14", name: "Delhi", country: "India" },
  { id: "15", name: "Berlin", country: "Germany" },
  { id: "16", name: "Madrid", country: "Spain" },
  { id: "17", name: "Rome", country: "Italy" },
  { id: "18", name: "Amsterdam", country: "Netherlands" },
  { id: "19", name: "Toronto", country: "Canada" },
  { id: "20", name: "Mexico City", country: "Mexico" },
];

// Mock recent cities
const mockRecentCities: RecentCity[] = [
  { id: "1", name: "San Francisco", country: "USA", temperature: 72 },
  { id: "2", name: "Seattle", country: "USA", temperature: 68 },
  { id: "3", name: "Portland", country: "USA", temperature: 70 },
];

function CityCard({ city, temperature, onPress }: { city: City; temperature?: number; onPress: () => void }) {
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
        {temperature !== undefined && (
          <View className="items-center">
            <MaterialIcons name="wb-sunny" size={20} color="#FFE66D" />
            <Text className="text-sm font-bold text-foreground">{temperature}°</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

export default function SearchScreen() {
  const colors = useColors();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<City[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text.trim().length > 0) {
      setIsSearching(true);
      // Simulate search delay
      setTimeout(() => {
        const results = allCities.filter(
          (city) =>
            city.name.toLowerCase().includes(text.toLowerCase()) ||
            city.country.toLowerCase().includes(text.toLowerCase())
        );
        setSearchResults(results.slice(0, 10));
        setIsSearching(false);
      }, 300);
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  };

  const handleCitySelect = (city: City) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // In a real app, this would update the selected city and navigate back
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
              {searchResults.map((city) => (
                <CityCard
                  key={city.id}
                  city={city}
                  onPress={() => handleCitySelect(city)}
                />
              ))}
              {!isSearching && searchResults.length === 0 && (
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
              <View className="gap-3">
                <Text className="text-lg font-bold text-foreground">Recent Cities</Text>
                {mockRecentCities.map((city) => (
                  <CityCard
                    key={city.id}
                    city={city}
                    temperature={city.temperature}
                    onPress={() => handleCitySelect(city)}
                  />
                ))}
              </View>

              {/* Popular Cities */}
              <View className="gap-3">
                <Text className="text-lg font-bold text-foreground">Popular Cities</Text>
                {allCities.slice(0, 8).map((city) => (
                  <CityCard
                    key={city.id}
                    city={city}
                    onPress={() => handleCitySelect(city)}
                  />
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
