import { useEffect } from 'react';
import { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native';
import { ScrollView } from 'react-native';
import { StatusBar } from 'react-native';
import { StyleSheet } from 'react-native';
import { Text } from 'react-native';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import Ionicons from '@expo/vector-icons/Ionicons';

type WeatherData = {
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
};

const WEATHER_CODES: Record<number, string> = {
  0: 'Clear Sky',
  1: 'Mostly Clear',
  2: 'Partly Cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Foggy',
  51: 'Light Drizzle',
  53: 'Drizzle',
  55: 'Heavy Drizzle',
  61: 'Light Rain',
  63: 'Rain',
  65: 'Heavy Rain',
  71: 'Light Snow',
  73: 'Snow',
  75: 'Heavy Snow',
  80: 'Rain Showers',
  95: 'Thunderstorm',
};

export default function HomeScreen() {
  const [now, setNow] = useState(new Date());
  const [locationLabel, setLocationLabel] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Location permission denied');
          setLoading(false);
          return;
        }

        const position = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = position.coords;

        const places = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (places.length > 0) {
          const place = places[0];
          const city = place.city || place.subregion || place.district || '';
          const region = place.region || '';
          const country = place.isoCountryCode || place.country || '';
          setLocationLabel([city, region, country].filter(Boolean).join(', ').toUpperCase());
        }

        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
        );
        const data = await response.json();
        const current = data.current;

        setWeather({
          temperature: Math.round(current.temperature_2m),
          condition: WEATHER_CODES[current.weather_code] ?? 'Unknown',
          humidity: Math.round(current.relative_humidity_2m),
          windSpeed: Math.round(current.wind_speed_10m),
        });
      } catch {
        setErrorMsg('Could not load location or weather');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const timeString = now.toLocaleTimeString('en-US', { hour12: true });
  const dateString = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <LinearGradient colors={['#4A0E17', '#2A080C']} style={styles.background}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.locationRow}>
            <View style={styles.locationPill}>
              <Ionicons name="location-outline" size={14} color="#D4AF37" />
              <Text style={styles.locationText}>
                {locationLabel ?? (loading ? 'LOCATING...' : 'LOCATION UNAVAILABLE')}
              </Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="time-outline" size={14} color="#D4AF37" />
              <Text style={styles.cardLabel}>CURRENT TIME</Text>
            </View>
            <Text style={styles.bigText}>{timeString}</Text>
            <View style={styles.dateRow}>
              <Ionicons name="calendar-outline" size={12} color="#A3A3A3" />
              <Text style={styles.dateText}>{dateString}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardLabel}> ? WEATHER UPDATES</Text>
            </View>

            {loading ? (
              <ActivityIndicator color="#D4AF37" style={styles.loader} />
            ) : weather ? (
              <>
                <Text style={styles.tempText}>{weather.temperature}°C</Text>
                <Text style={styles.weatherText}>{weather.condition}</Text>
                <View style={styles.statsRow}>
                  <View style={styles.statPill}>
                    <Text style={styles.statLabel}>HUMIDITY</Text>
                    <Text style={styles.statValue}>{weather.humidity}%</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statPill}>
                    <Text style={styles.statLabel}>WIND</Text>
                    <Text style={styles.statValue}>{weather.windSpeed} km/h</Text>
                  </View>
                </View>
              </>
            ) : (
              <Text style={styles.subText}>{errorMsg ?? 'No data'}</Text>
            )}
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="logo-react" size={14} color="#D4AF37" />
              <Text style={styles.cardLabel}>REACT NATIVE</Text>
            </View>
            <View style={styles.brandRow}>
              <Text style={styles.bigText}>SIR MAGS</Text>
            </View>
          </View>

          <View style={styles.footerRow}>
            <Ionicons name="logo-react" size={11} color="#D4AF37" />
            <Text style={styles.footer}>REACT NATIVE · LIVE MONITORS</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 50,
    paddingBottom: 24,
    gap: 20,
  },

  locationRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 6,
  },

  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },

  locationText: {
    color: '#C7C7C7',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
  },

  card: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 15,
    padding: 30,
    marginBottom: 0,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },

  cardLabel: {
    color: '#D4AF37',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },

  bigText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 36,
  },

  subText: {
    color: '#B5B5B5',
    fontSize: 12,
    marginTop: 8,
  },

  loader: {
    marginTop: 14,
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },

  dateText: {
    color: '#B5B5B5',
    fontSize: 12,
  },

  tempText: {
    color: '#FFFFFF',
    fontSize: 44,
    fontWeight: '800',
    lineHeight: 48,
  },

  weatherText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
    marginTop: -2,
  },

  statsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginTop: 16,
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 14,
    overflow: 'hidden',
  },

  statPill: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },

  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginVertical: 10,
  },

  statLabel: {
    color: '#9A9A9A',
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },

  statValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginTop: 4,
  },

  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 100,
  },

  footer: {
    color: '#D4AF37',
    textAlign: 'center',
    marginTop: 0,
    letterSpacing: 3,
    fontSize: 12,
  },
});