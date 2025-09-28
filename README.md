# Simple Geofencing PWA

A minimal React Native Progressive Web App for geofencing functionality. Perfect for testing on older iOS devices like iPhone 5/6.

## Features

- Set up a geofence with center coordinates and radius
- Real-time location monitoring
- Simple YES/NO display when inside/outside the geofence
- Works as a PWA on mobile browsers
- Optimized for older iOS devices

## Setup

1. Install dependencies:
```bash
npm install
```

2. Install Expo CLI globally (if not already installed):
```bash
npm install -g expo-cli
```

3. Start the development server:
```bash
expo start --web
```

4. Open the app in your mobile browser or scan the QR code with Expo Go app.

## Usage

1. **Setup Phase**: Enter the center coordinates (latitude, longitude) and radius in meters
2. **Grant Location Permission**: Allow the app to access your location
3. **Monitor Status**: The app will show "YES" when inside the geofence and "NO" when outside

## For PWA Installation

1. Open the web app in Safari on your iPhone
2. Tap the Share button
3. Select "Add to Home Screen"
4. The app will behave like a native app

## Testing Coordinates

You can use these sample coordinates for testing:
- **San Francisco**: 37.7749, -122.4194
- **New York**: 40.7128, -74.0060
- **London**: 51.5074, -0.1278

Set a radius of 100-1000 meters for testing.

## Technical Details

- Uses Haversine formula for distance calculation
- Updates location every 5 seconds or when moved 10+ meters
- Requires location permissions
- Optimized for performance on older devices

## Browser Compatibility

- Safari on iOS 9+
- Chrome on Android
- Modern desktop browsers

## Notes for iPhone 5/6

- Ensure iOS is updated to the latest supported version
- Location accuracy may vary on older devices
- Consider using WiFi for better GPS performance