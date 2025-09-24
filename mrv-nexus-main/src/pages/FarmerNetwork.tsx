import { useState, useEffect } from 'react';
import { getFarmers, updateFarmer, addFarmer, addLog } from '@/utils/localStorage';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users, Edit, Plus, MapPin, TreePine } from 'lucide-react';
import type { Farmer } from '@/utils/localStorage';

const FarmerNetwork = () => {
  const [farmers, setFarmers] = useState(getFarmers());
  const [selectedFarmer, setSelectedFarmer] = useState<Farmer | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newFarmer, setNewFarmer] = useState<Farmer>({
    id: '',
    name: '',
    village: '',
    project: '',
    land: 0,
    trees: 0,
    credits: 0
  });

  const handleRowClick = (farmer: Farmer) => {
    setSelectedFarmer(farmer);
    setIsDialogOpen(true);
    setIsEditing(false);
  };

  const handleEditFarmer = () => {
    setIsEditing(true);
  };

  const handleSaveFarmer = () => {
    if (selectedFarmer) {
      updateFarmer(selectedFarmer);
      setFarmers(getFarmers());
      addLog(`Agent ${selectedFarmer.id} profile updated by ADMIN_001`, 'success');
      setIsEditing(false);
      setIsDialogOpen(false);
    }
  };

  const handleAddFarmer = () => {
    if (newFarmer.name && newFarmer.id) {
      const farmerToAdd = {
        ...newFarmer,
        credits: newFarmer.trees * 0.05 // Calculate credits
      };
      addFarmer(farmerToAdd);
      setFarmers(getFarmers());
      addLog(`New agent ${newFarmer.id} added to network`, 'success');
      setNewFarmer({
        id: '',
        name: '',
        village: '',
        project: '',
        land: 0,
        trees: 0,
        credits: 0
      });
    }
  };

  const handleInputChange = (field: keyof Farmer, value: string | number) => {
    if (selectedFarmer) {
      setSelectedFarmer({
        ...selectedFarmer,
        [field]: value
      });
    }
  };

  const handleNewFarmerChange = (field: keyof Farmer, value: string | number) => {
    setNewFarmer({
      ...newFarmer,
      [field]: value
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-tactical-bold text-foreground">FARMER NETWORK</h1>
          <p className="text-muted-foreground font-tactical text-sm">Agent database and profile management</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-tactical">
          <Users className="h-4 w-4 text-primary" />
          <span className="text-primary">{farmers.length} AGENTS ACTIVE</span>
        </div>
      </div>

      {/* Add New Farmer */}
      <div className="panel-tactical p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-tactical-bold text-foreground">ADD NEW AGENT</h2>
          <Plus className="h-5 w-5 text-primary" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">AGENT ID</Label>
            <Input 
              className="input-tactical font-tactical" 
              placeholder="F-XX"
              value={newFarmer.id}
              onChange={(e) => handleNewFarmerChange('id', e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">NAME</Label>
            <Input 
              className="input-tactical font-tactical" 
              placeholder="Agent Name"
              value={newFarmer.name}
              onChange={(e) => handleNewFarmerChange('name', e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">VILLAGE</Label>
            <Input 
              className="input-tactical font-tactical" 
              placeholder="Location"
              value={newFarmer.village}
              onChange={(e) => handleNewFarmerChange('village', e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">PROJECT TYPE</Label>
            <Input 
              className="input-tactical font-tactical" 
              placeholder="Mission Type"
              value={newFarmer.project}
              onChange={(e) => handleNewFarmerChange('project', e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs font-tactical text-muted-foreground">LAND SIZE</Label>
            <Input 
              type="number" 
              className="input-tactical font-tactical" 
              placeholder="0.0"
              value={newFarmer.land}
              onChange={(e) => handleNewFarmerChange('land', parseFloat(e.target.value) || 0)}
            />
          </div>
          <div className="flex items-end">
            <Button onClick={handleAddFarmer} className="btn-tactical w-full">
              DEPLOY AGENT
            </Button>
          </div>
        </div>
      </div>

      {/* Farmers Table */}
      <div className="panel-tactical overflow-hidden">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-tactical-bold text-foreground">ACTIVE AGENTS</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr className="text-left text-xs font-tactical text-muted-foreground">
                <th className="p-4">AGENT ID</th>
                <th className="p-4">NAME</th>
                <th className="p-4">VILLAGE</th>
                <th className="p-4">PROJECT TYPE</th>
                <th className="p-4">LAND SIZE</th>
                <th className="p-4">TREES PLANTED</th>
                <th className="p-4">EST. CREDITS</th>
                <th className="p-4">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {farmers.map((farmer, index) => (
                <tr 
                  key={farmer.id} 
                  className="border-b border-border hover:bg-muted/20 cursor-pointer transition-colors font-tactical text-sm"
                  onClick={() => handleRowClick(farmer)}
                >
                  <td className="p-4 text-primary">{farmer.id}</td>
                  <td className="p-4 text-foreground">{farmer.name}</td>
                  <td className="p-4 text-muted-foreground">{farmer.village}</td>
                  <td className="p-4 text-muted-foreground">{farmer.project}</td>
                  <td className="p-4 text-muted-foreground">{farmer.land} ha</td>
                  <td className="p-4 text-muted-foreground">{farmer.trees}</td>
                  <td className="p-4 text-accent">{farmer.credits.toFixed(1)}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-sm text-xs font-tactical ${
                      farmer.trees > 0 ? 'status-active' : 'status-warning'
                    }`}>
                      {farmer.trees > 0 ? 'ACTIVE' : 'PENDING'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Farmer Detail Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="panel-tactical max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-tactical-bold text-foreground flex items-center space-x-2">
              <Users className="h-5 w-5 text-primary" />
              <span>AGENT PROFILE: {selectedFarmer?.id}</span>
            </DialogTitle>
          </DialogHeader>
          
          {selectedFarmer && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-tactical text-muted-foreground">AGENT ID</Label>
                  <Input 
                    className="input-tactical font-tactical" 
                    value={selectedFarmer.id}
                    disabled={!isEditing}
                    onChange={(e) => handleInputChange('id', e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-xs font-tactical text-muted-foreground">NAME</Label>
                  <Input 
                    className="input-tactical font-tactical" 
                    value={selectedFarmer.name}
                    disabled={!isEditing}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-xs font-tactical text-muted-foreground">VILLAGE</Label>
                  <Input 
                    className="input-tactical font-tactical" 
                    value={selectedFarmer.village}
                    disabled={!isEditing}
                    onChange={(e) => handleInputChange('village', e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-xs font-tactical text-muted-foreground">PROJECT TYPE</Label>
                  <Input 
                    className="input-tactical font-tactical" 
                    value={selectedFarmer.project}
                    disabled={!isEditing}
                    onChange={(e) => handleInputChange('project', e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-xs font-tactical text-muted-foreground">LAND SIZE (ha)</Label>
                  <Input 
                    type="number" 
                    className="input-tactical font-tactical" 
                    value={selectedFarmer.land}
                    disabled={!isEditing}
                    onChange={(e) => handleInputChange('land', parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label className="text-xs font-tactical text-muted-foreground">TREES PLANTED</Label>
                  <Input 
                    type="number" 
                    className="input-tactical font-tactical" 
                    value={selectedFarmer.trees}
                    disabled={!isEditing}
                    onChange={(e) => handleInputChange('trees', parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="panel-tactical p-4 text-center">
                  <MapPin className="h-8 w-8 text-primary mx-auto mb-2" />
                  <p className="text-xs font-tactical text-muted-foreground">LOCATION</p>
                  <p className="text-lg font-tactical-bold text-foreground">{selectedFarmer.village}</p>
                </div>
                <div className="panel-tactical p-4 text-center">
                  <TreePine className="h-8 w-8 text-accent mx-auto mb-2" />
                  <p className="text-xs font-tactical text-muted-foreground">TREES</p>
                  <p className="text-lg font-tactical-bold text-foreground">{selectedFarmer.trees}</p>
                </div>
                <div className="panel-tactical p-4 text-center">
                  <div className="w-8 h-8 bg-primary rounded-full mx-auto mb-2 flex items-center justify-center">
                    <span className="text-primary-foreground font-tactical-bold text-xs">C</span>
                  </div>
                  <p className="text-xs font-tactical text-muted-foreground">CREDITS</p>
                  <p className="text-lg font-tactical-bold text-foreground">{selectedFarmer.credits.toFixed(1)}</p>
                </div>
              </div>

              <div className="flex space-x-2 pt-4 border-t border-border">
                {!isEditing ? (
                  <Button onClick={handleEditFarmer} className="btn-tactical flex-1">
                    <Edit className="h-4 w-4 mr-2" />
                    EDIT PROFILE
                  </Button>
                ) : (
                  <>
                    <Button onClick={handleSaveFarmer} className="btn-tactical flex-1">
                      SAVE CHANGES
                    </Button>
                    <Button onClick={() => setIsEditing(false)} className="btn-tactical-ghost">
                      CANCEL
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FarmerNetwork;