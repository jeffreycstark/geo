import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    Platform,
} from 'react-native';
import * as Location from 'expo-location';

export default function App() {
    const [centerLat, setCenterLat] = useState('');
    const [centerLng, setCenterLng] = useState('');
    const [radius, setRadius] = useState('');
    const [isSetup, setIsSetup] = useState(false);
    const [currentLocation, setCurrentLocation] = useState(null);
    const [isInside, setIsInside] = useState(false);
    const [watching, setWatching] = useState(false);
    const [distance, setDistance] = useState(null);
    const [locationSubscription, setLocationSubscription] = useState(null);

    // Calculate distance between two points using Haversine formula
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371e3; // Earth's radius in meters
        const φ1 = (lat1 * Math.PI) / 180;
        const φ2 = (lat2 * Math.PI) / 180;
        const Δφ = ((lat2 - lat1) * Math.PI) / 180;
        const Δλ = ((lon2 - lon1) * Math.PI) / 180;

        const a =
            Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c; // Distance in meters
    };

    // Request location permissions
    const requestLocationPermission = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission denied', 'Location permission is required for geofencing');
                return false;
            }
            return true;
        } catch (error) {
            Alert.alert('Error', 'Failed to request location permission');
            return false;
        }
    };

    // Setup geofence
    const setupGeofence = async () => {
        if (!centerLat || !centerLng || !radius) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        const lat = parseFloat(centerLat);
        const lng = parseFloat(centerLng);
        const rad = parseFloat(radius);

        if (isNaN(lat) || isNaN(lng) || isNaN(rad)) {
            Alert.alert('Error', 'Please enter valid numbers');
            return;
        }

        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            Alert.alert('Error', 'Please enter valid coordinates');
            return;
        }

        if (rad <= 0) {
            Alert.alert('Error', 'Radius must be greater than 0');
            return;
        }

        const hasPermission = await requestLocationPermission();
        if (!hasPermission) return;

        setIsSetup(true);
        startWatching();
    };

    // Start watching location
    const startWatching = async () => {
        try {
            setWatching(true);

            // Get initial location
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            updateLocation(location);

            // Watch for location changes
            const subscription = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.High,
                    timeInterval: 5000, // Update every 5 seconds
                    distanceInterval: 10, // Update when moved 10 meters
                },
                updateLocation
            );

            setLocationSubscription(subscription);
        } catch (error) {
            Alert.alert('Error', 'Failed to get location');
            setWatching(false);
        }
    };

    // Update location and check geofence
    const updateLocation = (location) => {
        const { latitude, longitude } = location.coords;
        setCurrentLocation({ latitude, longitude });

        const centerLatNum = parseFloat(centerLat);
        const centerLngNum = parseFloat(centerLng);
        const radiusNum = parseFloat(radius);

        const dist = calculateDistance(latitude, longitude, centerLatNum, centerLngNum);
        setDistance(Math.round(dist));
        setIsInside(dist <= radiusNum);
    };

    // Reset app
    const reset = () => {
        // Clean up location subscription
        if (locationSubscription) {
            locationSubscription.remove();
            setLocationSubscription(null);
        }

        setIsSetup(false);
        setWatching(false);
        setCurrentLocation(null);
        setIsInside(false);
        setDistance(null);
        setCenterLat('');
        setCenterLng('');
        setRadius('');
    };

    // Get current location for setup
    const useCurrentLocation = async () => {
        const hasPermission = await requestLocationPermission();
        if (!hasPermission) return;

        try {
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            setCenterLat(location.coords.latitude.toFixed(6));
            setCenterLng(location.coords.longitude.toFixed(6));
        } catch (error) {
            Alert.alert('Error', 'Failed to get current location');
        }
    };

    // Clean up on unmount
    useEffect(() => {
        return () => {
            if (locationSubscription) {
                locationSubscription.remove();
            }
        };
    }, [locationSubscription]);

    if (!isSetup) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Geofencing Setup</Text>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Center Latitude:</Text>
                    <TextInput
                        style={styles.input}
                        value={centerLat}
                        onChangeText={setCenterLat}
                        placeholder="e.g., 37.7749"
                        keyboardType="numeric"
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Center Longitude:</Text>
                    <TextInput
                        style={styles.input}
                        value={centerLng}
                        onChangeText={setCenterLng}
                        placeholder="e.g., -122.4194"
                        keyboardType="numeric"
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Radius (meters):</Text>
                    <TextInput
                        style={styles.input}
                        value={radius}
                        onChangeText={setRadius}
                        placeholder="e.g., 100"
                        keyboardType="numeric"
                    />
                </View>

                <TouchableOpacity style={styles.helperButton} onPress={useCurrentLocation}>
                    <Text style={styles.helperButtonText}>📍 Use Current Location</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.button} onPress={setupGeofence}>
                    <Text style={styles.buttonText}>Start Geofencing</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Geofencing Active</Text>

            <View style={[styles.statusContainer, isInside ? styles.statusInside : styles.statusOutside]}>
                <Text style={[styles.status, isInside ? styles.inside : styles.outside]}>
                    {isInside ? '✓' : '✗'}
                </Text>
                <Text style={styles.statusLabel}>
                    {isInside ? 'Inside Geofence' : 'Outside Geofence'}
                </Text>
                {distance !== null && (
                    <Text style={styles.distanceText}>
                        {distance}m from center
                    </Text>
                )}
            </View>

            {currentLocation && (
                <View style={styles.infoContainer}>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>📍 Current:</Text>
                        <Text style={styles.infoValue}>
                            {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>🎯 Center:</Text>
                        <Text style={styles.infoValue}>
                            {centerLat}, {centerLng}
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>⭕ Radius:</Text>
                        <Text style={styles.infoValue}>{radius}m</Text>
                    </View>
                </View>
            )}

            <TouchableOpacity style={styles.resetButton} onPress={reset}>
                <Text style={styles.buttonText}>Reset</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#fff',
        justifyContent: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 30,
        color: '#333',
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        marginBottom: 5,
        fontWeight: '500',
        color: '#555',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#fafafa',
    },
    button: {
        backgroundColor: '#007AFF',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
    },
    helperButton: {
        backgroundColor: '#f0f0f0',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    helperButtonText: {
        color: '#007AFF',
        fontSize: 16,
        fontWeight: '500',
    },
    resetButton: {
        backgroundColor: '#FF3B30',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    statusContainer: {
        alignItems: 'center',
        marginBottom: 30,
        padding: 20,
        borderRadius: 15,
        borderWidth: 2,
    },
    statusInside: {
        backgroundColor: '#E8F5E9',
        borderColor: '#34C759',
    },
    statusOutside: {
        backgroundColor: '#FFEBEE',
        borderColor: '#FF3B30',
    },
    status: {
        fontSize: 72,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    inside: {
        color: '#34C759',
    },
    outside: {
        color: '#FF3B30',
    },
    statusLabel: {
        fontSize: 20,
        color: '#666',
        fontWeight: '600',
    },
    distanceText: {
        fontSize: 16,
        color: '#888',
        marginTop: 5,
        fontWeight: '500',
    },
    infoContainer: {
        backgroundColor: '#f8f8f8',
        padding: 15,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
        alignItems: 'center',
    },
    infoLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
    },
    infoValue: {
        fontSize: 14,
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
        color: '#333',
        flex: 1,
        textAlign: 'right',
    },
});