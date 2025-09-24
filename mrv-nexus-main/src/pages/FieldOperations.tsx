import { useState, useEffect } from 'react';
import { getFieldReports, addFieldReport, getFarmers, addLog } from '@/utils/localStorage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Plus, FileText, Calendar, Crosshair } from 'lucide-react';
import type { FieldReport } from '@/utils/localStorage';

const FieldOperations = () => {
  const [fieldReports, setFieldReports] = useState(getFieldReports());
  const [farmers] = useState(getFarmers());
  const [newReport, setNewReport] = useState<FieldReport>({
    id: '',
    farmerId: '',
    landSize: 0,
    cropType: '',
    plantCount: 0,
    date: new Date().toISOString().split('T')[0],
    geoCoords: ''
  });

  const handleInputChange = (field: keyof FieldReport, value: string | number) => {
    setNewReport({
      ...newReport,
      [field]: value
    });
  };

  const handleSubmitReport = () => {
    if (newReport.farmerId && newReport.cropType) {
      const reportToAdd = {
        ...newReport,
        id: `REP-${Date.now()}`
      };
      
      addFieldReport(reportToAdd);
      setFieldReports(getFieldReports());
      addLog(`Field report submitted for Agent ${newReport.farmerId}`, 'success');
      
      // Reset form
      setNewReport({
        id: '',
        farmerId: '',
        landSize: 0,
        cropType: '',
        plantCount: 0,
        date: new Date().toISOString().split('T')[0],
        geoCoords: ''
      });
    }
  };

  const generateRandomCoords = () => {
    // Generate random coordinates for India region
    const lat = (Math.random() * 8 + 20).toFixed(6); // 20-28 degrees
    const lng = (Math.random() * 15 + 70).toFixed(6); // 70-85 degrees
    handleInputChange('geoCoords', `${lat}, ${lng}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-tactical-bold text-foreground">FIELD OPERATIONS</h1>
          <p className="text-muted-foreground font-tactical text-sm">Mission reporting and field data management</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-tactical">
          <MapPin className="h-4 w-4 text-primary" />
          <span className="text-primary">{fieldReports.length} REPORTS LOGGED</span>
        </div>
      </div>

      {/* Add New Field Report */}
      <div className="panel-tactical p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-tactical-bold text-foreground">NEW FIELD REPORT</h2>
          <Plus className="h-5 w-5 text-primary" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Agent Selection */}
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">AGENT ID</Label>
            <Select onValueChange={(value) => handleInputChange('farmerId', value)}>
              <SelectTrigger className="input-tactical font-tactical">
                <SelectValue placeholder="Select Agent" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {farmers.map((farmer) => (
                  <SelectItem key={farmer.id} value={farmer.id} className="font-tactical">
                    {farmer.id} - {farmer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Land Size */}
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">LAND SIZE (ha)</Label>
            <Input 
              type="number" 
              step="0.1"
              className="input-tactical font-tactical" 
              placeholder="0.0"
              value={newReport.landSize}
              onChange={(e) => handleInputChange('landSize', parseFloat(e.target.value) || 0)}
            />
          </div>

          {/* Crop/Tree Type */}
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">CROP/TREE TYPE</Label>
            <Input 
              className="input-tactical font-tactical" 
              placeholder="e.g. Agroforestry, Rice"
              value={newReport.cropType}
              onChange={(e) => handleInputChange('cropType', e.target.value)}
            />
          </div>

          {/* Plant Count */}
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">PLANT COUNT</Label>
            <Input 
              type="number" 
              className="input-tactical font-tactical" 
              placeholder="0"
              value={newReport.plantCount}
              onChange={(e) => handleInputChange('plantCount', parseInt(e.target.value) || 0)}
            />
          </div>

          {/* Date */}
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">DATE</Label>
            <Input 
              type="date" 
              className="input-tactical font-tactical" 
              value={newReport.date}
              onChange={(e) => handleInputChange('date', e.target.value)}
            />
          </div>

          {/* Geo Coordinates */}
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">GEO-COORDINATES</Label>
            <div className="flex space-x-2">
              <Input 
                className="input-tactical font-tactical flex-1" 
                placeholder="lat, lng"
                value={newReport.geoCoords}
                onChange={(e) => handleInputChange('geoCoords', e.target.value)}
              />
              <Button 
                onClick={generateRandomCoords}
                className="btn-tactical-ghost px-3"
                title="Generate coordinates"
              >
                <Crosshair className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <Button onClick={handleSubmitReport} className="btn-tactical">
            <FileText className="h-4 w-4 mr-2" />
            SUBMIT FIELD REPORT
          </Button>
        </div>
      </div>

      {/* Field Reports Table */}
      <div className="panel-tactical overflow-hidden">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-tactical-bold text-foreground">FIELD REPORTS LOG</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr className="text-left text-xs font-tactical text-muted-foreground">
                <th className="p-4">REPORT ID</th>
                <th className="p-4">AGENT ID</th>
                <th className="p-4">LAND SIZE</th>
                <th className="p-4">CROP/TREE TYPE</th>
                <th className="p-4">PLANT COUNT</th>
                <th className="p-4">DATE</th>
                <th className="p-4">COORDINATES</th>
                <th className="p-4">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {fieldReports.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground font-tactical">
                    No field reports submitted yet. Submit your first report above.
                  </td>
                </tr>
              ) : (
                fieldReports.map((report) => (
                  <tr 
                    key={report.id} 
                    className="border-b border-border hover:bg-muted/20 transition-colors font-tactical text-sm"
                  >
                    <td className="p-4 text-primary">{report.id}</td>
                    <td className="p-4 text-primary">{report.farmerId}</td>
                    <td className="p-4 text-muted-foreground">{report.landSize} ha</td>
                    <td className="p-4 text-foreground">{report.cropType}</td>
                    <td className="p-4 text-muted-foreground">{report.plantCount}</td>
                    <td className="p-4 text-muted-foreground">{report.date}</td>
                    <td className="p-4 text-muted-foreground font-mono text-xs">{report.geoCoords}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 rounded-sm text-xs font-tactical status-active">
                        VERIFIED
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="panel-tactical p-4 text-center">
          <FileText className="h-8 w-8 text-primary mx-auto mb-2" />
          <p className="text-xs font-tactical text-muted-foreground">TOTAL REPORTS</p>
          <p className="text-2xl font-tactical-bold text-foreground">{fieldReports.length}</p>
        </div>
        <div className="panel-tactical p-4 text-center">
          <MapPin className="h-8 w-8 text-accent mx-auto mb-2" />
          <p className="text-xs font-tactical text-muted-foreground">LAND SURVEYED</p>
          <p className="text-2xl font-tactical-bold text-foreground">
            {fieldReports.reduce((sum, r) => sum + r.landSize, 0).toFixed(1)} ha
          </p>
        </div>
        <div className="panel-tactical p-4 text-center">
          <div className="w-8 h-8 bg-primary rounded-full mx-auto mb-2 flex items-center justify-center">
            <span className="text-primary-foreground font-tactical-bold text-xs">P</span>
          </div>
          <p className="text-xs font-tactical text-muted-foreground">PLANTS RECORDED</p>
          <p className="text-2xl font-tactical-bold text-foreground">
            {fieldReports.reduce((sum, r) => sum + r.plantCount, 0)}
          </p>
        </div>
        <div className="panel-tactical p-4 text-center">
          <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-xs font-tactical text-muted-foreground">THIS MONTH</p>
          <p className="text-2xl font-tactical-bold text-foreground">
            {fieldReports.filter(r => {
              const reportDate = new Date(r.date);
              const now = new Date();
              return reportDate.getMonth() === now.getMonth() && reportDate.getFullYear() === now.getFullYear();
            }).length}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FieldOperations;