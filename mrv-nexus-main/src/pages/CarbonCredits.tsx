import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { getFarmers, getCreditsData, saveCreditsData } from '@/utils/localStorage';
import { Button } from '@/components/ui/button';
import { Coins, Download, TrendingUp, Users, Leaf, Calculator } from 'lucide-react';

const CarbonCredits = () => {
  const [farmers] = useState(getFarmers());
  const [creditsData, setCreditsData] = useState(getCreditsData());

  // Calculate credits per farmer (trees × 0.05)
  const farmersWithCredits = farmers.map(farmer => ({
    ...farmer,
    calculatedCredits: farmer.trees * 0.05
  }));

  // Total credits
  const totalCredits = farmersWithCredits.reduce((sum, f) => sum + f.calculatedCredits, 0);

  // Chart data for line graph
  const lineChartData = creditsData.map((value, index) => ({
    week: `Week ${index + 1}`,
    credits: value,
    projected: value * 1.1 // 10% growth projection
  }));

  // Bar chart data for farmers
  const farmerCreditsData = farmersWithCredits
    .filter(f => f.trees > 0)
    .map(farmer => ({
      name: farmer.id,
      credits: farmer.calculatedCredits,
      trees: farmer.trees
    }))
    .sort((a, b) => b.credits - a.credits)
    .slice(0, 10); // Top 10

  const exportCredits = () => {
    const csvContent = [
      ['Agent ID', 'Name', 'Village', 'Trees', 'Credits', 'Date'].join(','),
      ...farmersWithCredits.map(farmer => [
        farmer.id,
        farmer.name,
        farmer.village,
        farmer.trees,
        farmer.calculatedCredits.toFixed(2),
        new Date().toISOString().split('T')[0]
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mrv-carbon-credits-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportJSON = () => {
    const jsonData = {
      exportDate: new Date().toISOString(),
      totalCredits: totalCredits,
      farmers: farmersWithCredits.map(farmer => ({
        agentId: farmer.id,
        name: farmer.name,
        village: farmer.village,
        treesPlanted: farmer.trees,
        creditsEarned: farmer.calculatedCredits,
        landSize: farmer.land,
        projectType: farmer.project
      })),
      weeklyData: lineChartData
    };

    const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mrv-carbon-credits-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-tactical-bold text-foreground">CARBON CREDITS</h1>
          <p className="text-muted-foreground font-tactical text-sm">Credit calculation and growth tracking</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-tactical">
          <Coins className="h-4 w-4 text-primary animate-tactical-pulse" />
          <span className="text-primary">{totalCredits.toFixed(1)} CREDITS ACTIVE</span>
        </div>
      </div>

      {/* Credit Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="panel-tactical p-6 text-center">
          <Coins className="h-8 w-8 text-primary mx-auto mb-3 animate-tactical-glow" />
          <p className="text-xs font-tactical text-muted-foreground">TOTAL CREDITS</p>
          <p className="text-3xl font-tactical-bold text-primary">{totalCredits.toFixed(1)}</p>
        </div>
        <div className="panel-tactical p-6 text-center">
          <Users className="h-8 w-8 text-accent mx-auto mb-3" />
          <p className="text-xs font-tactical text-muted-foreground">ACTIVE AGENTS</p>
          <p className="text-3xl font-tactical-bold text-foreground">{farmersWithCredits.filter(f => f.trees > 0).length}</p>
        </div>
        <div className="panel-tactical p-6 text-center">
          <Leaf className="h-8 w-8 text-accent mx-auto mb-3" />
          <p className="text-xs font-tactical text-muted-foreground">TREES TRACKED</p>
          <p className="text-3xl font-tactical-bold text-foreground">{farmersWithCredits.reduce((sum, f) => sum + f.trees, 0)}</p>
        </div>
        <div className="panel-tactical p-6 text-center">
          <Calculator className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-xs font-tactical text-muted-foreground">AVG PER AGENT</p>
          <p className="text-3xl font-tactical-bold text-foreground">
            {farmers.length > 0 ? (totalCredits / farmersWithCredits.filter(f => f.trees > 0).length || 0).toFixed(1) : '0.0'}
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Credit Growth Over Time */}
        <div className="panel-tactical p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-tactical-bold text-foreground">CREDIT GROWTH TIMELINE</h2>
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="week" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  fontFamily="JetBrains Mono, monospace"
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  fontFamily="JetBrains Mono, monospace"
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '4px',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '12px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="credits" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                  name="Actual Credits"
                />
                <Line 
                  type="monotone" 
                  dataKey="projected" 
                  stroke="hsl(var(--accent))" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ fill: 'hsl(var(--accent))', strokeWidth: 2, r: 4 }}
                  name="Projected"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Performers */}
        <div className="panel-tactical p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-tactical-bold text-foreground">TOP CREDIT EARNERS</h2>
            <Coins className="h-5 w-5 text-primary" />
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={farmerCreditsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="name" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={10}
                  fontFamily="JetBrains Mono, monospace"
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  fontFamily="JetBrains Mono, monospace"
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '4px',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '12px'
                  }}
                />
                <Bar 
                  dataKey="credits" 
                  fill="hsl(var(--primary))"
                  name="Credits"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Credit Calculation Table */}
      <div className="panel-tactical overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-tactical-bold text-foreground">CREDIT CALCULATIONS</h2>
          <div className="flex space-x-2">
            <Button onClick={exportCredits} className="btn-tactical-ghost">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button onClick={exportJSON} className="btn-tactical">
              <Download className="h-4 w-4 mr-2" />
              Export JSON
            </Button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr className="text-left text-xs font-tactical text-muted-foreground">
                <th className="p-4">AGENT ID</th>
                <th className="p-4">NAME</th>
                <th className="p-4">VILLAGE</th>
                <th className="p-4">TREES PLANTED</th>
                <th className="p-4">RATE (per tree)</th>
                <th className="p-4">CREDITS EARNED</th>
                <th className="p-4">PROJECT TYPE</th>
                <th className="p-4">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {farmersWithCredits.map((farmer) => (
                <tr 
                  key={farmer.id} 
                  className="border-b border-border hover:bg-muted/20 transition-colors font-tactical text-sm"
                >
                  <td className="p-4 text-primary">{farmer.id}</td>
                  <td className="p-4 text-foreground">{farmer.name}</td>
                  <td className="p-4 text-muted-foreground">{farmer.village}</td>
                  <td className="p-4 text-accent font-tactical-bold">{farmer.trees}</td>
                  <td className="p-4 text-muted-foreground">0.05</td>
                  <td className="p-4 text-primary font-tactical-bold">{farmer.calculatedCredits.toFixed(2)}</td>
                  <td className="p-4 text-muted-foreground">{farmer.project}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-sm text-xs font-tactical ${
                      farmer.calculatedCredits > 0 ? 'status-active' : 'status-warning'
                    }`}>
                      {farmer.calculatedCredits > 0 ? 'EARNING' : 'PENDING'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CarbonCredits;