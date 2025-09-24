# Location Preview Feature Guide

## 🗺️ How Location Preview Works

The Field Report page now includes a **Location Preview** feature that allows you to see exactly where your activity is happening on the map in real-time.

### ✨ Features Added:

1. **📍 Real-time Coordinate Validation**
   - Instant validation as you type coordinates
   - Clear error messages for invalid formats
   - Visual feedback with red border for errors

2. **👁️ Preview on Map Button**
   - Click to instantly see your location on the map
   - Opens Map Viewer in a new tab
   - Shows a pulsing orange marker for your preview location

3. **🎯 Smart Map Integration**
   - Map automatically centers on your preview location
   - Preview marker clearly distinguished from saved reports
   - Easy to clear preview when done

### 🚀 How to Use:

#### Step 1: Enter Coordinates
In the Field Report form, enter coordinates in one of these ways:

**Option A: Auto-location**
1. Click "Get Current Location" button
2. Allow browser permission when prompted
3. Coordinates auto-filled

**Option B: Manual Entry**
1. Type coordinates in format: `latitude, longitude`
2. Example: `25.3176, 82.9739` (Varanasi, India)
3. Real-time validation shows if format is correct

#### Step 2: Preview on Map
1. Click "Preview on Map" button
2. Map Viewer opens in new tab
3. See your exact location marked with orange pulsing marker
4. Map centers on your coordinates

#### Step 3: Verify Location
1. Check if the marker is in the right place
2. Zoom in/out to see surrounding area
3. Verify this matches your actual field location

#### Step 4: Clear Preview (Optional)
1. Click the "X" button in Map Viewer header
2. Preview marker disappears
3. Ready for next location

### 🎨 Visual Indicators:

- **🟠 Orange Pulsing Marker**: Your preview location
- **🟢 Green Markers**: Saved field reports
- **📍 Legend**: Shows preview status in map legend
- **❌ Red Border**: Invalid coordinate format
- **✅ Green Check**: Valid coordinates

### 📍 Sample Indian Coordinates:

For testing, try these real Indian locations:

```
Delhi: 28.6139, 77.2090
Mumbai: 19.0760, 72.8777
Bangalore: 12.9716, 77.5946
Chennai: 13.0827, 80.2707
Kolkata: 22.5726, 88.3639
Hyderabad: 17.3850, 78.4867
Pune: 18.5204, 73.8567
Ahmedabad: 23.0225, 72.5714
Jaipur: 26.9124, 75.7873
Surat: 21.1702, 72.8311
```

### 🔧 Technical Details:

- **Coordinate Format**: Latitude, Longitude (decimal degrees)
- **Range Validation**: 
  - Latitude: -90 to 90
  - Longitude: -180 to 180
- **Precision**: Up to 6 decimal places
- **Storage**: Preview coordinates stored in localStorage
- **Map Integration**: Uses react-leaflet with OpenStreetMap tiles

### 💡 Tips:

1. **For India**: Most coordinates will be positive latitude (North) and positive longitude (East)
2. **Accuracy**: More decimal places = more precise location
3. **Mobile**: Works great on mobile devices with GPS
4. **Offline**: Preview works even without internet (uses cached map tiles)

### 🚨 Troubleshooting:

**Invalid Coordinate Format Error:**
- Ensure you're using decimal degrees, not degrees/minutes/seconds
- Use comma to separate latitude and longitude
- Don't include symbols like °, ', "

**Preview Button Disabled:**
- Check that coordinates are entered
- Verify format is correct (no red border)
- Ensure coordinates are within valid ranges

**Map Doesn't Show Preview:**
- Check browser console for errors
- Ensure JavaScript is enabled
- Try refreshing the Map Viewer tab

This feature makes it easy to verify field locations before saving reports, ensuring accurate geospatial data for your MRV operations!
