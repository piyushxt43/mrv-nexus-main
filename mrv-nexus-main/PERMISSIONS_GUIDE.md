# Field Report - Browser Permissions Guide

## Required Permissions for Full Functionality

The Field Report page requires two main browser permissions to work properly:

### 1. 📍 Location Access (Geolocation)

**What it's used for:**
- Automatically capture GPS coordinates when clicking "Get Current Location"
- Essential for mapping field reports on the Map Viewer

**How to enable:**

#### Chrome/Edge:
1. Click the lock icon in the address bar
2. Set "Location" to "Allow"
3. Refresh the page

#### Firefox:
1. Click the shield icon in the address bar
2. Click "Turn off Enhanced Tracking Protection for this site"
3. Refresh the page

#### Safari:
1. Go to Safari > Preferences > Websites > Location
2. Set the site to "Allow"
3. Refresh the page

### 2. 📷 Camera Access

**What it's used for:**
- Capture photos directly from your device camera
- Alternative to uploading files from storage

**How to enable:**

#### Chrome/Edge:
1. Click the camera icon in the address bar
2. Select "Always allow" for camera access
3. Click "Done"

#### Firefox:
1. Click the shield icon in the address bar
2. Allow camera permissions when prompted
3. Refresh the page

#### Safari:
1. Go to Safari > Preferences > Websites > Camera
2. Set the site to "Allow"
3. Refresh the page

## Troubleshooting

### Location Access Denied
- **Error:** "Location access denied by user"
- **Solution:** 
  1. Check browser permissions (see above)
  2. Ensure location services are enabled on your device
  3. Try refreshing the page after enabling permissions

### Camera Access Denied
- **Error:** "Camera access denied. Please allow camera permission"
- **Solution:**
  1. Check browser permissions (see above)
  2. Ensure no other applications are using the camera
  3. Try refreshing the page after enabling permissions

### Camera Not Found
- **Error:** "No camera found. Please use file upload instead"
- **Solution:**
  1. Check if your device has a camera
  2. Ensure camera drivers are installed
  3. Use the "Upload File" button as an alternative

## Alternative Methods

If permissions are not available:

### For Location:
- Manually enter coordinates in the format: `latitude, longitude`
- Example: `25.3176, 82.9739`

### For Photos:
- Use the "Upload File" button to select images from your device storage
- Supported formats: JPG, PNG, GIF, WebP
- Maximum file size: 5MB

## Security Note

These permissions are only requested when you actively use the features:
- Location permission is requested only when clicking "Get Current Location"
- Camera permission is requested only when clicking "Capture Photo"

The application will work without these permissions, but with limited functionality.
