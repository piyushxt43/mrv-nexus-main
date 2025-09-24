import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { 
  MapPin, 
  Camera, 
  Upload, 
  Save, 
  Wifi, 
  WifiOff,
  Calendar,
  User,
  Phone,
  Home,
  Ruler,
  TreePine,
  Hash,
  Image as ImageIcon,
  Eye,
  Navigation
} from 'lucide-react';
import { getFarmers, addFieldReport, addLog, addFarmer, Farmer } from '@/utils/localStorage';

interface FieldReportForm {
  farmerName: string;
  phone: string;
  village: string;
  landSize: string;
  cropType: string;
  plantCount: string;
  date: string;
  photo: File | null;
  geoCoords: string;
  notes: string;
}

const CROP_TYPES = [
  'Agroforestry',
  'Rice (AWD)',
  'Mango',
  'Teak',
  'Bamboo',
  'Neem',
  'Eucalyptus',
  'Other'
];

const FieldReport = () => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [coordinateError, setCoordinateError] = useState('');
  const [formData, setFormData] = useState<FieldReportForm>({
    farmerName: '',
    phone: '',
    village: '',
    landSize: '',
    cropType: '',
    plantCount: '',
    date: new Date().toISOString().split('T')[0],
    photo: null,
    geoCoords: '',
    notes: ''
  });

  useEffect(() => {
    // Load farmers data
    const farmersData = getFarmers();
    setFarmers(farmersData);

    // Listen for online/offline status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleInputChange = (field: keyof FieldReportForm, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Validate coordinates when they change
    if (field === 'geoCoords') {
      validateCoordinates(value);
    }
  };

  const validateCoordinates = (coords: string) => {
    if (!coords.trim()) {
      setCoordinateError('');
      return true;
    }

    try {
      const [latStr, lngStr] = coords.split(',').map(coord => coord.trim());
      const lat = parseFloat(latStr);
      const lng = parseFloat(lngStr);

      if (isNaN(lat) || isNaN(lng)) {
        setCoordinateError('Invalid coordinate format. Use: latitude, longitude');
        return false;
      }

      if (lat < -90 || lat > 90) {
        setCoordinateError('Latitude must be between -90 and 90');
        return false;
      }

      if (lng < -180 || lng > 180) {
        setCoordinateError('Longitude must be between -180 and 180');
        return false;
      }

      setCoordinateError('');
      return true;
    } catch {
      setCoordinateError('Invalid coordinate format. Use: latitude, longitude');
      return false;
    }
  };


  const handlePhoneChange = (value: string) => {
    // Format phone number to E.164 format
    const cleaned = value.replace(/\D/g, '');
    let formatted = '';
    
    if (cleaned.length > 0) {
      if (cleaned.startsWith('91')) {
        formatted = `+${cleaned}`;
      } else {
        formatted = `+91${cleaned}`;
      }
    }
    
    setFormData(prev => ({ ...prev, phone: formatted }));
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Location Error",
        description: "Geolocation is not supported by this browser.",
        variant: "destructive"
      });
      return;
    }

    setIsGettingLocation(true);
    
    // First check if we can access geolocation
    navigator.permissions?.query({ name: 'geolocation' as PermissionName }).then((result) => {
      if (result.state === 'denied') {
        setIsGettingLocation(false);
        toast({
          title: "Location Access Denied",
          description: "Please enable location access in your browser settings and refresh the page.",
          variant: "destructive"
        });
        return;
      }
      
      // If permission is granted or prompt, proceed with location request
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const coords = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
          setFormData(prev => ({ ...prev, geoCoords: coords }));
          setIsGettingLocation(false);
          
          toast({
            title: "Location Captured",
            description: `Coordinates: ${coords}`,
          });
        },
        (error) => {
          setIsGettingLocation(false);
          let message = "Unable to retrieve location.";
          let action = "";
          
          switch(error.code) {
            case error.PERMISSION_DENIED:
              message = "Location access denied. Please enable location access in your browser settings.";
              action = "Go to browser settings > Privacy & Security > Site Settings > Location";
              break;
            case error.POSITION_UNAVAILABLE:
              message = "Location information unavailable. Please check your GPS/network connection.";
              break;
            case error.TIMEOUT:
              message = "Location request timed out. Please try again.";
              break;
          }
          
          toast({
            title: "Location Error",
            description: `${message}${action ? ` ${action}` : ""}`,
            variant: "destructive"
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 300000 // 5 minutes
        }
      );
    }).catch(() => {
      // Fallback if permissions API is not supported
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const coords = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
          setFormData(prev => ({ ...prev, geoCoords: coords }));
          setIsGettingLocation(false);
          
          toast({
            title: "Location Captured",
            description: `Coordinates: ${coords}`,
          });
        },
        (error) => {
          setIsGettingLocation(false);
          let message = "Unable to retrieve location.";
          
          switch(error.code) {
            case error.PERMISSION_DENIED:
              message = "Location access denied. Please enable location access in your browser settings and refresh the page.";
              break;
            case error.POSITION_UNAVAILABLE:
              message = "Location information unavailable.";
              break;
            case error.TIMEOUT:
              message = "Location request timed out.";
              break;
          }
          
          toast({
            title: "Location Error",
            description: message,
            variant: "destructive"
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 300000
        }
      );
    });
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid File",
          description: "Please select an image file.",
          variant: "destructive"
        });
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 5MB.",
          variant: "destructive"
        });
        return;
      }
      
      setFormData(prev => ({ ...prev, photo: file }));
    }
  };

  const capturePhoto = async () => {
    try {
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast({
          title: "Camera Not Supported",
          description: "Camera access is not supported in this browser. Please use file upload instead.",
          variant: "destructive"
        });
        fileInputRef.current?.click();
        return;
      }

      // Request camera permission
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment', // Prefer back camera on mobile
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });

      // Create a video element to capture the photo
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      // Create a canvas to capture the photo
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Wait for video to be ready
      video.addEventListener('loadedmetadata', () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw the current frame to canvas
        ctx?.drawImage(video, 0, 0);

        // Convert canvas to blob
        canvas.toBlob((blob) => {
          if (blob) {
            // Create a file from the blob
            const file = new File([blob], `camera_capture_${Date.now()}.jpg`, {
              type: 'image/jpeg',
              lastModified: Date.now()
            });

            // Set the captured photo
            setFormData(prev => ({ ...prev, photo: file }));

            toast({
              title: "Photo Captured",
              description: "Photo has been captured successfully from your camera.",
            });
          }

          // Stop the camera stream
          stream.getTracks().forEach(track => track.stop());
        }, 'image/jpeg', 0.8);
      });

    } catch (error: any) {
      console.error('Camera access error:', error);
      
      let message = "Unable to access camera.";
      if (error.name === 'NotAllowedError') {
        message = "Camera access denied. Please allow camera permission and try again.";
      } else if (error.name === 'NotFoundError') {
        message = "No camera found. Please use file upload instead.";
      } else if (error.name === 'NotSupportedError') {
        message = "Camera not supported. Please use file upload instead.";
      }

      toast({
        title: "Camera Error",
        description: message,
        variant: "destructive"
      });

      // Fallback to file input
      fileInputRef.current?.click();
    }
  };

  const validateForm = (): boolean => {
    const required = ['farmerName', 'phone', 'village', 'landSize', 'cropType', 'plantCount'];
    
    for (const field of required) {
      if (!formData[field as keyof FieldReportForm]) {
        toast({
          title: "Validation Error",
          description: `Please fill in all required fields.`,
          variant: "destructive"
        });
        return false;
      }
    }

    // Validate phone number format
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phoneRegex.test(formData.phone)) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number in E.164 format.",
        variant: "destructive"
      });
      return false;
    }

    // Validate land size and plant count are numbers
    if (isNaN(Number(formData.landSize)) || Number(formData.landSize) <= 0) {
      toast({
        title: "Invalid Land Size",
        description: "Please enter a valid land size in hectares.",
        variant: "destructive"
      });
      return false;
    }

    if (isNaN(Number(formData.plantCount)) || Number(formData.plantCount) <= 0) {
      toast({
        title: "Invalid Plant Count",
        description: "Please enter a valid number of plants.",
        variant: "destructive"
      });
      return false;
    }

    return true;
  };

  const saveOffline = () => {
    if (!validateForm()) return;

    // Generate farmer ID automatically
    const farmerId = `F-${String(farmers.length + 1).padStart(3, '0')}`;

    // Check if farmer already exists by name and village
    const existingFarmer = farmers.find(f => f.name === formData.farmerName && f.village === formData.village);
    
    if (!existingFarmer) {
      // Create new farmer
      const newFarmer: Farmer = {
        id: farmerId,
        name: formData.farmerName,
        village: formData.village,
        project: formData.cropType,
        land: Number(formData.landSize),
        trees: Number(formData.plantCount),
        credits: 0 // New farmers start with 0 credits
      };
      addFarmer(newFarmer);
      
      // Update farmers list
      setFarmers(prev => [...prev, newFarmer]);
      
      toast({
        title: "New Farmer Created",
        description: `Farmer ${formData.farmerName} (${farmerId}) has been added to the system.`,
      });
    }

    const reportData = {
      id: `FR-${Date.now()}`,
      farmerId: existingFarmer ? existingFarmer.id : farmerId,
      farmerName: formData.farmerName,
      phone: formData.phone,
      village: formData.village,
      landSize: Number(formData.landSize),
      cropType: formData.cropType,
      plantCount: Number(formData.plantCount),
      date: formData.date,
      geoCoords: formData.geoCoords,
      notes: formData.notes,
      photo: formData.photo ? formData.photo.name : null,
      status: 'offline',
      createdAt: new Date().toISOString()
    };

    // Save to localStorage
    const existingReports = JSON.parse(localStorage.getItem('mrv_field_reports') || '[]');
    existingReports.push(reportData);
    localStorage.setItem('mrv_field_reports', JSON.stringify(existingReports));

    // Add to logs
    addLog(`Field report saved offline for farmer ${formData.farmerName} (${existingFarmer ? existingFarmer.id : farmerId})`, 'info');

    toast({
      title: "Report Saved Offline",
      description: "Field report has been saved locally and will sync when online.",
    });

    // Reset form
    setFormData({
      farmerName: '',
      phone: '',
      village: '',
      landSize: '',
      cropType: '',
      plantCount: '',
      date: new Date().toISOString().split('T')[0],
      photo: null,
      geoCoords: '',
      notes: ''
    });
  };

  const saveAndSync = () => {
    if (!validateForm()) return;

    if (!isOnline) {
      toast({
        title: "No Internet Connection",
        description: "Cannot sync report. Saving offline instead.",
        variant: "destructive"
      });
      saveOffline();
      return;
    }

    // For now, just save offline since there's no backend
    // In a real implementation, this would send to server
    toast({
      title: "Sync Not Available",
      description: "Backend sync not implemented. Saving offline.",
      variant: "destructive"
    });
    saveOffline();
  };

  const previewOnMap = () => {
    if (!formData.geoCoords.trim()) {
      toast({
        title: "No Coordinates",
        description: "Please enter coordinates to preview on map.",
        variant: "destructive"
      });
      return;
    }

    if (!validateCoordinates(formData.geoCoords)) {
      toast({
        title: "Invalid Coordinates",
        description: coordinateError,
        variant: "destructive"
      });
      return;
    }

    // Store preview coordinates in localStorage for Map Viewer to pick up
    localStorage.setItem('mrv_preview_coords', formData.geoCoords);
    
    // Navigate to map viewer
    window.open('/map-viewer', '_blank');
    
    toast({
      title: "Map Preview Opened",
      description: "Location preview has been opened in the Map Viewer.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-tactical-bold text-foreground">FIELD REPORT / DATA COLLECTION</h1>
          <p className="text-muted-foreground font-tactical text-sm">Capture and submit field operational data</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-tactical">
          {isOnline ? (
            <>
              <Wifi className="h-4 w-4 text-accent" />
              <span className="text-accent">ONLINE</span>
            </>
          ) : (
            <>
              <WifiOff className="h-4 w-4 text-primary" />
              <span className="text-primary">OFFLINE</span>
            </>
          )}
        </div>
      </div>

      {/* Form */}
      <Card className="panel-tactical">
        <CardHeader>
          <CardTitle className="text-xl font-tactical-bold text-foreground flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-primary" />
            <span>FIELD DATA ENTRY</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Farmer Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="farmerName" className="text-sm font-tactical text-foreground">
                <User className="h-4 w-4 inline mr-2" />
                Farmer Name *
              </Label>
              <Input
                id="farmerName"
                value={formData.farmerName}
                onChange={(e) => handleInputChange('farmerName', e.target.value)}
                className="input-tactical"
                placeholder="Enter farmer name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-tactical text-foreground">
                <Phone className="h-4 w-4 inline mr-2" />
                Phone (E.164) *
              </Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                className="input-tactical"
                placeholder="+91XXXXXXXXXX"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="village" className="text-sm font-tactical text-foreground">
                <Home className="h-4 w-4 inline mr-2" />
                Village *
              </Label>
              <Input
                id="village"
                value={formData.village}
                onChange={(e) => handleInputChange('village', e.target.value)}
                className="input-tactical"
                placeholder="Enter village name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="landSize" className="text-sm font-tactical text-foreground">
                <Ruler className="h-4 w-4 inline mr-2" />
                Land Size (hectares) *
              </Label>
              <Input
                id="landSize"
                type="number"
                step="0.1"
                value={formData.landSize}
                onChange={(e) => handleInputChange('landSize', e.target.value)}
                className="input-tactical"
                placeholder="0.0"
              />
            </div>
          </div>

          {/* Field Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="cropType" className="text-sm font-tactical text-foreground">
                <TreePine className="h-4 w-4 inline mr-2" />
                Crop/Tree Type *
              </Label>
              <Select value={formData.cropType} onValueChange={(value) => handleInputChange('cropType', value)}>
                <SelectTrigger className="input-tactical">
                  <SelectValue placeholder="Select crop type" />
                </SelectTrigger>
                <SelectContent>
                  {CROP_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="plantCount" className="text-sm font-tactical text-foreground">
                <Hash className="h-4 w-4 inline mr-2" />
                Plant Count *
              </Label>
              <Input
                id="plantCount"
                type="number"
                value={formData.plantCount}
                onChange={(e) => handleInputChange('plantCount', e.target.value)}
                className="input-tactical"
                placeholder="0"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date" className="text-sm font-tactical text-foreground">
              <Calendar className="h-4 w-4 inline mr-2" />
              Date *
            </Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => handleInputChange('date', e.target.value)}
              className="input-tactical"
            />
          </div>

          {/* Photo Upload */}
          <div className="space-y-2">
            <Label className="text-sm font-tactical text-foreground">
              <ImageIcon className="h-4 w-4 inline mr-2" />
              Photo Upload
            </Label>
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <Button
                type="button"
                onClick={capturePhoto}
                className="btn-tactical-ghost flex items-center space-x-2"
              >
                <Camera className="h-4 w-4" />
                <span>Capture Photo</span>
              </Button>
              <Button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-tactical-ghost flex items-center space-x-2"
              >
                <Upload className="h-4 w-4" />
                <span>Upload File</span>
              </Button>
            </div>
            <div className="text-xs font-tactical text-muted-foreground">
              💡 <strong>Capture Photo:</strong> Uses your device camera (allow permission when prompted)
              <br />
              📁 <strong>Upload File:</strong> Select image from your device storage
            </div>
            {formData.photo && (
              <div className="mt-2 p-3 bg-input border border-border rounded-sm">
                <p className="text-sm font-tactical text-foreground">
                  ✅ Selected: {formData.photo.name} ({(formData.photo.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              </div>
            )}
          </div>

          {/* Geo-coordinates */}
          <div className="space-y-2">
            <Label className="text-sm font-tactical text-foreground">
              <MapPin className="h-4 w-4 inline mr-2" />
              Geo-coordinates
            </Label>
            <div className="flex flex-col sm:flex-row gap-4">
              <Input
                value={formData.geoCoords}
                onChange={(e) => handleInputChange('geoCoords', e.target.value)}
                className={`input-tactical flex-1 ${coordinateError ? 'border-destructive' : ''}`}
                placeholder="Latitude, Longitude (e.g., 25.3176, 82.9739)"
              />
              <Button
                type="button"
                onClick={getCurrentLocation}
                disabled={isGettingLocation}
                className="btn-tactical-ghost flex items-center space-x-2"
              >
                <MapPin className="h-4 w-4" />
                <span>{isGettingLocation ? 'Getting...' : 'Get Current Location'}</span>
              </Button>
              <Button
                type="button"
                onClick={previewOnMap}
                disabled={!formData.geoCoords.trim() || !!coordinateError}
                className="btn-tactical-ghost flex items-center space-x-2"
              >
                <Eye className="h-4 w-4" />
                <span>Preview on Map</span>
              </Button>
            </div>
            {coordinateError && (
              <div className="text-xs font-tactical text-destructive">
                ❌ {coordinateError}
              </div>
            )}
            <div className="text-xs font-tactical text-muted-foreground">
              📍 <strong>Auto-location:</strong> Allow location access when prompted (or enter manually)
              <br />
              💡 <strong>Format:</strong> Enter coordinates as "latitude, longitude" (e.g., 25.3176, 82.9739)
              <br />
              🗺️ <strong>Preview:</strong> Click "Preview on Map" to see location on the map viewer
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-sm font-tactical text-foreground">
              Additional Notes
            </Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className="input-tactical"
              placeholder="Enter any additional observations or notes..."
              rows={3}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-border">
            <Button
              onClick={saveOffline}
              className="btn-tactical flex items-center space-x-2 flex-1"
            >
              <WifiOff className="h-4 w-4" />
              <span>Save Offline</span>
            </Button>
            <Button
              onClick={saveAndSync}
              className="btn-tactical flex items-center space-x-2 flex-1"
            >
              <Wifi className="h-4 w-4" />
              <span>Save & Sync</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FieldReport;
