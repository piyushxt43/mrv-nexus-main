import { useState, useEffect } from 'react';
import { getLogs, addLog } from '@/utils/localStorage';
import { Button } from '@/components/ui/button';
import { Satellite, Play, Terminal, Activity, Zap } from 'lucide-react';
import type { LogEntry } from '@/utils/localStorage';

const RemoteSensing = () => {
  const [logs, setLogs] = useState(getLogs());
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const satelliteMessages = [
    "Sentinel-2 NDVI processed for Village X",
    "Landsat-8 imagery acquired for target zone",
    "MODIS vegetation index updated",
    "Biomass estimation model executed",
    "Carbon stock assessment completed", 
    "Deforestation alert triggered",
    "Crop health analysis finished",
    "Soil moisture data synchronized",
    "Thermal anomaly detected",
    "Land use classification updated"
  ];

  const runAnalysis = () => {
    setIsAnalyzing(true);
    
    // Simulate analysis delay
    setTimeout(() => {
      const randomMessage = satelliteMessages[Math.floor(Math.random() * satelliteMessages.length)];
      addLog(randomMessage, 'success');
      setLogs(getLogs());
      setIsAnalyzing(false);
    }, 2000);
  };

  const getLogIcon = (type: LogEntry['type']) => {
    switch (type) {
      case 'success':
        return <div className="w-2 h-2 bg-accent rounded-full animate-tactical-pulse" />;
      case 'warning':
        return <div className="w-2 h-2 bg-primary rounded-full animate-tactical-pulse" />;
      case 'error':
        return <div className="w-2 h-2 bg-destructive rounded-full animate-tactical-pulse" />;
      default:
        return <div className="w-2 h-2 bg-muted-foreground rounded-full" />;
    }
  };

  const getLogColor = (type: LogEntry['type']) => {
    switch (type) {
      case 'success':
        return 'text-accent';
      case 'warning':
        return 'text-primary';
      case 'error':
        return 'text-destructive';
      default:
        return 'text-foreground';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-tactical-bold text-foreground">REMOTE SENSING</h1>
          <p className="text-muted-foreground font-tactical text-sm">Satellite data feeds and analysis console</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-tactical">
          <Satellite className="h-4 w-4 text-primary animate-tactical-pulse" />
          <span className="text-primary">UPLINK ACTIVE</span>
        </div>
      </div>

      {/* Control Panel */}
      <div className="panel-tactical p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-tactical-bold text-foreground">ANALYSIS CONTROL</h2>
          <Terminal className="h-5 w-5 text-primary" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 bg-muted/20 rounded-sm">
            <Satellite className="h-8 w-8 text-primary mx-auto mb-2" />
            <p className="text-xs font-tactical text-muted-foreground">SENTINEL-2</p>
            <p className="text-sm font-tactical-bold text-accent">ONLINE</p>
          </div>
          <div className="text-center p-4 bg-muted/20 rounded-sm">
            <Activity className="h-8 w-8 text-primary mx-auto mb-2" />
            <p className="text-xs font-tactical text-muted-foreground">LANDSAT-8</p>
            <p className="text-sm font-tactical-bold text-accent">ONLINE</p>
          </div>
          <div className="text-center p-4 bg-muted/20 rounded-sm">
            <Zap className="h-8 w-8 text-primary mx-auto mb-2" />
            <p className="text-xs font-tactical text-muted-foreground">MODIS</p>
            <p className="text-sm font-tactical-bold text-accent">ONLINE</p>
          </div>
          <div className="text-center p-4 bg-muted/20 rounded-sm">
            <div className="w-8 h-8 bg-primary rounded-full mx-auto mb-2 flex items-center justify-center">
              <span className="text-primary-foreground font-tactical-bold text-xs">AI</span>
            </div>
            <p className="text-xs font-tactical text-muted-foreground">ML ENGINE</p>
            <p className="text-sm font-tactical-bold text-accent">READY</p>
          </div>
        </div>

        <Button 
          onClick={runAnalysis} 
          disabled={isAnalyzing}
          className="btn-tactical"
        >
          <Play className="h-4 w-4 mr-2" />
          {isAnalyzing ? 'ANALYZING...' : 'RUN ANALYSIS'}
        </Button>
      </div>

      {/* Satellite Feed Console */}
      <div className="panel-tactical overflow-hidden">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-tactical-bold text-foreground">SATELLITE FEED CONSOLE</h2>
            <div className="flex items-center space-x-2 text-xs font-tactical">
              <div className="w-2 h-2 bg-accent rounded-full animate-tactical-pulse"></div>
              <span className="text-accent">LIVE FEED</span>
            </div>
          </div>
        </div>
        
        <div className="bg-card/50 h-96 overflow-y-auto font-mono text-sm">
          <div className="p-4 space-y-2">
            {logs.map((log) => (
              <div key={log.id} className="flex items-start space-x-3 group hover:bg-muted/10 p-2 rounded-sm">
                <div className="flex items-center space-x-2 min-w-[120px]">
                  <span className="text-xs font-tactical text-muted-foreground">
                    [{log.timestamp}]
                  </span>
                  {getLogIcon(log.type)}
                </div>
                <div className={`font-tactical text-sm ${getLogColor(log.type)} flex-1`}>
                  {log.message}
                </div>
              </div>
            ))}
            
            {isAnalyzing && (
              <div className="flex items-start space-x-3 p-2 rounded-sm animate-tactical-pulse">
                <div className="flex items-center space-x-2 min-w-[120px]">
                  <span className="text-xs font-tactical text-muted-foreground">
                    [{new Date().toLocaleString('en-GB', { 
                      day: '2-digit', 
                      month: '2-digit', 
                      year: 'numeric', 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}]
                  </span>
                  <div className="w-2 h-2 bg-primary rounded-full animate-tactical-pulse" />
                </div>
                <div className="text-primary font-tactical text-sm">
                  Processing satellite imagery... Analyzing vegetation indices...
                </div>
              </div>
            )}
            
            {/* Terminal prompt */}
            <div className="flex items-center space-x-2 mt-4 p-2">
              <span className="text-primary font-tactical text-sm">satellite@mrv-ops:~$</span>
              <div className="w-2 h-4 bg-primary animate-tactical-pulse"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="panel-tactical p-4 text-center">
          <Satellite className="h-8 w-8 text-primary mx-auto mb-2" />
          <p className="text-xs font-tactical text-muted-foreground">SATELLITES ONLINE</p>
          <p className="text-2xl font-tactical-bold text-foreground">3</p>
        </div>
        <div className="panel-tactical p-4 text-center">
          <Terminal className="h-8 w-8 text-accent mx-auto mb-2" />
          <p className="text-xs font-tactical text-muted-foreground">TOTAL LOGS</p>
          <p className="text-2xl font-tactical-bold text-foreground">{logs.length}</p>
        </div>
        <div className="panel-tactical p-4 text-center">
          <Activity className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-xs font-tactical text-muted-foreground">DATA STREAMS</p>
          <p className="text-2xl font-tactical-bold text-foreground">12</p>
        </div>
        <div className="panel-tactical p-4 text-center">
          <Zap className="h-8 w-8 text-primary mx-auto mb-2 animate-tactical-glow" />
          <p className="text-xs font-tactical text-muted-foreground">UPTIME</p>
          <p className="text-lg font-tactical-bold text-foreground">99.7%</p>
        </div>
      </div>
    </div>
  );
};

export default RemoteSensing;