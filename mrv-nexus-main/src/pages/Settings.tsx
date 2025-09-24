import { useState, useEffect } from 'react';
import { getUserSettings, saveUserSettings, clearAllData } from '@/utils/localStorage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Settings as SettingsIcon, User, Database, AlertTriangle, Shield, Save, Trash2 } from 'lucide-react';
import type { UserSettings } from '@/utils/localStorage';

const Settings = () => {
  const [settings, setSettings] = useState(getUserSettings());
  const [tempSettings, setTempSettings] = useState(settings);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setHasChanges(JSON.stringify(settings) !== JSON.stringify(tempSettings));
  }, [settings, tempSettings]);

  const handleInputChange = (field: keyof UserSettings, value: string) => {
    setTempSettings({
      ...tempSettings,
      [field]: value
    });
  };

  const handleSaveSettings = () => {
    saveUserSettings(tempSettings);
    setSettings(tempSettings);
  };

  const handleResetData = () => {
    clearAllData();
    setIsResetDialogOpen(false);
    // Refresh the page to reload default data
    window.location.reload();
  };

  const systemInfo = {
    version: 'v1.0.0',
    buildDate: '2025-09-05',
    environment: 'PRODUCTION',
    classification: 'CLASSIFIED',
    uptime: '72:14:33',
    lastUpdate: new Date().toLocaleString('en-GB', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-tactical-bold text-foreground">SYSTEM SETTINGS</h1>
          <p className="text-muted-foreground font-tactical text-sm">Configuration and system management</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-tactical">
          <Shield className="h-4 w-4 text-primary animate-tactical-pulse" />
          <span className="text-primary">SECURE ACCESS</span>
        </div>
      </div>

      {/* User Profile Settings */}
      <div className="panel-tactical p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-tactical-bold text-foreground">USER PROFILE</h2>
          <User className="h-5 w-5 text-primary" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">USERNAME</Label>
            <Input 
              className="input-tactical font-tactical" 
              value={tempSettings.username}
              onChange={(e) => handleInputChange('username', e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">EMAIL</Label>
            <Input 
              className="input-tactical font-tactical" 
              type="email"
              value={tempSettings.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
            />
          </div>
        </div>

        <div className="mt-6 flex items-center space-x-3">
          <Button 
            onClick={handleSaveSettings}
            disabled={!hasChanges}
            className="btn-tactical"
          >
            <Save className="h-4 w-4 mr-2" />
            SAVE PROFILE
          </Button>
          {hasChanges && (
            <span className="text-xs font-tactical text-primary animate-tactical-pulse">
              * Unsaved changes detected
            </span>
          )}
        </div>
      </div>

      {/* System Information */}
      <div className="panel-tactical p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-tactical-bold text-foreground">SYSTEM INFORMATION</h2>
          <SettingsIcon className="h-5 w-5 text-primary" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-muted/20 p-4 rounded-sm">
            <p className="text-xs font-tactical text-muted-foreground">VERSION</p>
            <p className="text-lg font-tactical-bold text-foreground">{systemInfo.version}</p>
          </div>
          <div className="bg-muted/20 p-4 rounded-sm">
            <p className="text-xs font-tactical text-muted-foreground">BUILD DATE</p>
            <p className="text-lg font-tactical-bold text-foreground">{systemInfo.buildDate}</p>
          </div>
          <div className="bg-muted/20 p-4 rounded-sm">
            <p className="text-xs font-tactical text-muted-foreground">ENVIRONMENT</p>
            <p className="text-lg font-tactical-bold text-accent">{systemInfo.environment}</p>
          </div>
          <div className="bg-muted/20 p-4 rounded-sm">
            <p className="text-xs font-tactical text-muted-foreground">CLASSIFICATION</p>
            <p className="text-lg font-tactical-bold text-destructive">{systemInfo.classification}</p>
          </div>
          <div className="bg-muted/20 p-4 rounded-sm">
            <p className="text-xs font-tactical text-muted-foreground">UPTIME</p>
            <p className="text-lg font-tactical-bold text-foreground">{systemInfo.uptime}</p>
          </div>
          <div className="bg-muted/20 p-4 rounded-sm">
            <p className="text-xs font-tactical text-muted-foreground">LAST UPDATE</p>
            <p className="text-lg font-tactical-bold text-foreground">{systemInfo.lastUpdate}</p>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="panel-tactical p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-tactical-bold text-foreground">DATA MANAGEMENT</h2>
          <Database className="h-5 w-5 text-primary" />
        </div>
        
        <div className="space-y-4">
          <div className="bg-destructive/10 border border-destructive/30 p-4 rounded-sm">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-destructive mt-1" />
              <div className="flex-1">
                <h3 className="font-tactical-bold text-destructive mb-2">DANGER ZONE</h3>
                <p className="text-sm font-tactical text-muted-foreground mb-4">
                  This action will permanently delete all stored data including farmer profiles, 
                  field reports, logs, and settings. This cannot be undone.
                </p>
                <Button 
                  onClick={() => setIsResetDialogOpen(true)}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  RESET ALL DATA
                </Button>
              </div>
            </div>
          </div>

          <div className="bg-muted/20 p-4 rounded-sm">
            <h3 className="font-tactical-bold text-foreground mb-2">Data Export</h3>
            <p className="text-sm font-tactical text-muted-foreground mb-4">
              Export your data for backup or analysis purposes.
            </p>
            <div className="space-x-2">
              <Button className="btn-tactical-ghost">
                Export JSON
              </Button>
              <Button className="btn-tactical-ghost">
                Export CSV
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Security Status */}
      <div className="panel-tactical p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-tactical-bold text-foreground">SECURITY STATUS</h2>
          <Shield className="h-5 w-5 text-primary animate-tactical-glow" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-accent/10 border border-accent/30 rounded-sm">
            <Shield className="h-8 w-8 text-accent mx-auto mb-2" />
            <p className="text-xs font-tactical text-muted-foreground">ENCRYPTION</p>
            <p className="text-sm font-tactical-bold text-accent">ACTIVE</p>
          </div>
          <div className="text-center p-4 bg-primary/10 border border-primary/30 rounded-sm">
            <div className="w-8 h-8 bg-primary rounded-full mx-auto mb-2 flex items-center justify-center">
              <span className="text-primary-foreground font-tactical-bold text-xs">2FA</span>
            </div>
            <p className="text-xs font-tactical text-muted-foreground">TWO-FACTOR AUTH</p>
            <p className="text-sm font-tactical-bold text-primary">ENABLED</p>
          </div>
          <div className="text-center p-4 bg-accent/10 border border-accent/30 rounded-sm">
            <div className="w-8 h-8 bg-accent rounded-full mx-auto mb-2 flex items-center justify-center">
              <span className="text-accent-foreground font-tactical-bold text-xs">VPN</span>
            </div>
            <p className="text-xs font-tactical text-muted-foreground">SECURE TUNNEL</p>
            <p className="text-sm font-tactical-bold text-accent">CONNECTED</p>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Dialog */}
      <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
        <DialogContent className="panel-tactical max-w-md">
          <DialogHeader>
            <DialogTitle className="font-tactical-bold text-destructive flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span>CONFIRM DATA RESET</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="bg-destructive/10 border border-destructive/30 p-4 rounded-sm">
              <p className="font-tactical text-sm text-foreground">
                You are about to permanently delete ALL system data. This includes:
              </p>
              <ul className="mt-2 text-xs font-tactical text-muted-foreground space-y-1">
                <li>• All farmer/agent profiles</li>
                <li>• Field operation reports</li>
                <li>• Activity logs and history</li>
                <li>• Carbon credit calculations</li>
                <li>• User settings and preferences</li>
              </ul>
            </div>
            
            <p className="text-xs font-tactical text-destructive font-bold">
              THIS ACTION CANNOT BE UNDONE
            </p>
            
            <div className="flex space-x-2 pt-4">
              <Button 
                onClick={handleResetData}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90 flex-1"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                CONFIRM RESET
              </Button>
              <Button 
                onClick={() => setIsResetDialogOpen(false)}
                className="btn-tactical-ghost flex-1"
              >
                CANCEL
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Settings;