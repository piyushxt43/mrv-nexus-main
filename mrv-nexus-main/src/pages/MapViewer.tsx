import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { 
  Map, 
  MapPin, 
  Settings, 
  Layers, 
  Eye, 
  EyeOff,
  MapIcon,
  Satellite,
  RefreshCw,
  X
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getFieldReports, FieldReport } from '@/utils/localStorage';
import { useToast } from '@/hooks/use-toast';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom tactical marker icons
const tacticalMarkerIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
      <path fill="#FF6B35" stroke="#000" stroke-width="1" d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0zm0 17c-2.5 0-4.5-2-4.5-4.5s2-4.5 4.5-4.5 4.5 2 4.5 4.5-2 4.5-4.5 4.5z"/>
    </svg>
  `),
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  shadowSize: [41, 41]
});

const fieldReportMarkerIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
      <path fill="#00FF00" stroke="#000" stroke-width="1" d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0zm0 17c-2.5 0-4.5-2-4.5-4.5s2-4.5 4.5-4.5 4.5 2 4.5 4.5-2 4.5-4.5 4.5z"/>
    </svg>
  `),
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  shadowSize: [41, 41]
});

interface MapSettings {
  googleMapsApiKey: string;
  useGoogleMaps: boolean;
  showFieldReports: boolean;
  mapStyle: 'dark' | 'light' | 'satellite';
}

interface MapViewerProps {
  previewCoords?: string; // For preview from Field Report
}

const MapViewer = ({ previewCoords }: MapViewerProps) => {
  const { toast } = useToast();
  const [fieldReports, setFieldReports] = useState<FieldReport[]>([]);
  const [settings, setSettings] = useState<MapSettings>({
    googleMapsApiKey: '',
    useGoogleMaps: false,
    showFieldReports: true,
    mapStyle: 'dark'
  });
  const [showSettings, setShowSettings] = useState(false);
  const [mapCenter, setMapCenter] = useState<[number, number]>([25.3176, 82.9739]); // Default to India center

  useEffect(() => {
    // Load field reports
    const reports = getFieldReports();
    setFieldReports(reports);

    // Load settings from localStorage
    const savedSettings = localStorage.getItem('mrv_map_settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }

    // Check for preview coordinates from Field Report
    const previewCoords = localStorage.getItem('mrv_preview_coords');
    if (previewCoords && !previewCoords) {
      // If previewCoords prop is provided, use it
      // Otherwise, try to get user's current location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setMapCenter([position.coords.latitude, position.coords.longitude]);
          },
          () => {
            // Use default center if location access fails
            console.log('Location access denied or failed');
          }
        );
      }
    }
  }, []);

  const saveSettings = (newSettings: MapSettings) => {
    setSettings(newSettings);
    localStorage.setItem('mrv_map_settings', JSON.stringify(newSettings));
    toast({
      title: "Settings Saved",
      description: "Map settings have been updated.",
    });
  };

  const handleSettingsChange = (key: keyof MapSettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    saveSettings(newSettings);
  };

  // Filter field reports with valid coordinates
  const validFieldReports = useMemo(() => {
    return fieldReports.filter(report => {
      if (!report.geoCoords) return false;
      const [lat, lng] = report.geoCoords.split(',').map(coord => parseFloat(coord.trim()));
      return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
    });
  }, [fieldReports]);

  // Parse preview coordinates (from prop or localStorage)
  const previewMarker = useMemo(() => {
    const coordsToUse = previewCoords || localStorage.getItem('mrv_preview_coords');
    if (!coordsToUse) return null;
    
    try {
      const [lat, lng] = coordsToUse.split(',').map(coord => parseFloat(coord.trim()));
      if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return null;
      }
      return { lat, lng };
    } catch {
      return null;
    }
  }, [previewCoords]);

  // Update map center if preview coordinates are valid
  useEffect(() => {
    if (previewMarker) {
      setMapCenter([previewMarker.lat, previewMarker.lng]);
    }
  }, [previewMarker]);

  const getTileLayer = () => {
    if (settings.useGoogleMaps && settings.googleMapsApiKey) {
      // Google Maps tiles (requires API key)
      const style = settings.mapStyle === 'satellite' ? 'satellite' : 'roadmap';
      return (
        <TileLayer
          url={`https://mt1.google.com/vt/lyrs=${style}&x={x}&y={y}&z={z}`}
          attribution='&copy; Google Maps'
        />
      );
    }

    // OpenStreetMap tiles with dark theme support
    if (settings.mapStyle === 'dark') {
      return (
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
      );
    } else if (settings.mapStyle === 'satellite') {
      return (
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
        />
      );
    } else {
      return (
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
      );
    }
  };

  const refreshData = () => {
    const reports = getFieldReports();
    setFieldReports(reports);
    toast({
      title: "Data Refreshed",
      description: `Loaded ${reports.length} field reports.`,
    });
  };

  const clearPreviewCoords = () => {
    localStorage.removeItem('mrv_preview_coords');
    toast({
      title: "Preview Cleared",
      description: "Location preview has been cleared.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-tactical-bold text-foreground">MAP VIEWER / FIELD OPERATIONS</h1>
          <p className="text-muted-foreground font-tactical text-sm">
            Tactical field report visualization and geospatial analysis
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-xs font-tactical">
            <MapPin className="h-4 w-4 text-accent" />
            <span className="text-accent">{validFieldReports.length} REPORTS</span>
            {previewMarker && (
              <>
                <span className="text-muted-foreground">|</span>
                <span className="text-primary">1 PREVIEW</span>
              </>
            )}
          </div>
          {previewMarker && (
            <Button
              onClick={clearPreviewCoords}
              className="btn-tactical-ghost"
              size="sm"
              title="Clear Preview"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
          <Button
            onClick={() => setShowSettings(!showSettings)}
            className="btn-tactical-ghost"
            size="sm"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <Card className="panel-tactical">
          <CardHeader>
            <CardTitle className="text-lg font-tactical-bold text-foreground flex items-center space-x-2">
              <Settings className="h-5 w-5 text-primary" />
              <span>MAP CONFIGURATION</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-tactical text-foreground">Map Style</Label>
                  <Select 
                    value={settings.mapStyle} 
                    onValueChange={(value: 'dark' | 'light' | 'satellite') => 
                      handleSettingsChange('mapStyle', value)
                    }
                  >
                    <SelectTrigger className="input-tactical">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dark">Dark Tactical</SelectItem>
                      <SelectItem value="light">Light Standard</SelectItem>
                      <SelectItem value="satellite">Satellite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="showFieldReports"
                    checked={settings.showFieldReports}
                    onCheckedChange={(checked) => 
                      handleSettingsChange('showFieldReports', checked)
                    }
                  />
                  <Label htmlFor="showFieldReports" className="text-sm font-tactical text-foreground">
                    Show Field Reports
                  </Label>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="useGoogleMaps"
                    checked={settings.useGoogleMaps}
                    onCheckedChange={(checked) => 
                      handleSettingsChange('useGoogleMaps', checked)
                    }
                  />
                  <Label htmlFor="useGoogleMaps" className="text-sm font-tactical text-foreground">
                    Use Google Maps
                  </Label>
                </div>

                {settings.useGoogleMaps && (
                  <div className="space-y-2">
                    <Label className="text-sm font-tactical text-foreground">Google Maps API Key</Label>
                    <Input
                      type="password"
                      value={settings.googleMapsApiKey}
                      onChange={(e) => handleSettingsChange('googleMapsApiKey', e.target.value)}
                      className="input-tactical"
                      placeholder="Enter API key"
                    />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Map Container */}
      <Card className="panel-tactical">
        <CardHeader>
          <CardTitle className="text-lg font-tactical-bold text-foreground flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Map className="h-5 w-5 text-primary" />
              <span>FIELD OPERATIONS MAP</span>
            </div>
            <Button
              onClick={refreshData}
              className="btn-tactical-ghost"
              size="sm"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-96 md:h-[600px] w-full rounded-sm overflow-hidden border border-border">
            <MapContainer
              center={mapCenter}
              zoom={10}
              style={{ height: '100%', width: '100%' }}
              className="tactical-map"
            >
              {getTileLayer()}
              
              {/* Preview Marker (from Field Report) */}
              {previewMarker && (
                <Marker
                  key="preview-marker"
                  position={[previewMarker.lat, previewMarker.lng]}
                  icon={tacticalMarkerIcon}
                >
                  <Popup className="tactical-popup">
                    <div className="p-2 space-y-3 min-w-[200px]">
                      <div className="border-b border-border pb-2">
                        <h3 className="font-tactical-bold text-primary text-sm">
                          📍 LOCATION PREVIEW
                        </h3>
                      </div>
                      <div className="space-y-2 text-xs font-tactical">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Coordinates:</span>
                          <span className="text-foreground font-tactical-bold">
                            {previewMarker.lat.toFixed(6)}, {previewMarker.lng.toFixed(6)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Status:</span>
                          <span className="text-primary font-tactical-bold">PREVIEW</span>
                        </div>
                      </div>
                      <div className="border-t border-border pt-2">
                        <p className="text-xs font-tactical text-muted-foreground">
                          This location is being previewed from the Field Report form.
                        </p>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              )}

              {/* Field Report Markers */}
              {settings.showFieldReports && validFieldReports.map((report) => {
                const [lat, lng] = report.geoCoords.split(',').map(coord => parseFloat(coord.trim()));
                
                return (
                  <Marker
                    key={report.id}
                    position={[lat, lng]}
                    icon={fieldReportMarkerIcon}
                  >
                    <Popup className="tactical-popup">
                      <div className="p-2 space-y-3 min-w-[250px]">
                        <div className="border-b border-border pb-2">
                          <h3 className="font-tactical-bold text-foreground text-sm">
                            FIELD REPORT #{report.id}
                          </h3>
                        </div>
                        
                        <div className="space-y-2 text-xs font-tactical">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Farmer ID:</span>
                            <span className="text-foreground font-tactical-bold">{report.farmerId}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Farmer Name:</span>
                            <span className="text-foreground">{report.farmerName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Date:</span>
                            <span className="text-foreground">{new Date(report.date).toLocaleDateString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Activity:</span>
                            <span className="text-accent">{report.cropType}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Land Size:</span>
                            <span className="text-foreground">{report.landSize} ha</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Plant Count:</span>
                            <span className="text-foreground">{report.plantCount}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Village:</span>
                            <span className="text-foreground">{report.village}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Status:</span>
                            <span className={`font-tactical-bold ${
                              report.status === 'synced' ? 'text-accent' : 'text-primary'
                            }`}>
                              {report.status.toUpperCase()}
                            </span>
                          </div>
                        </div>

                        {report.notes && (
                          <div className="border-t border-border pt-2">
                            <p className="text-xs font-tactical text-muted-foreground">
                              <strong>Notes:</strong> {report.notes}
                            </p>
                          </div>
                        )}

                        {report.photo && (
                          <div className="border-t border-border pt-2">
                            <div className="flex items-center space-x-2">
                              <Eye className="h-3 w-3 text-primary" />
                              <span className="text-xs font-tactical text-primary">
                                Photo: {report.photo}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card className="panel-tactical">
        <CardHeader>
          <CardTitle className="text-lg font-tactical-bold text-foreground flex items-center space-x-2">
            <Layers className="h-5 w-5 text-primary" />
            <span>MAP LEGEND</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {previewMarker && (
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-primary rounded-full border border-border animate-tactical-pulse"></div>
                <span className="text-sm font-tactical text-primary">Location Preview</span>
              </div>
            )}
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-accent rounded-full border border-border"></div>
              <span className="text-sm font-tactical text-foreground">Field Reports ({validFieldReports.length})</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-primary rounded-full border border-border"></div>
              <span className="text-sm font-tactical text-foreground">Offline Reports</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-muted-foreground rounded-full border border-border"></div>
              <span className="text-sm font-tactical text-foreground">Synced Reports</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MapViewer;
