import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getFarmers, getLogs, getCreditsData } from '@/utils/localStorage';
import { Users, MapPin, AlertTriangle, TrendingUp, Activity, Satellite } from 'lucide-react';

const Dashboard = () => {
  const [farmers, setFarmers] = useState(getFarmers());
  const [logs, setLogs] = useState(getLogs());
  const [creditsData, setCreditsData] = useState(getCreditsData());

  useEffect(() => {
    setFarmers(getFarmers());
    setLogs(getLogs());
    setCreditsData(getCreditsData());
  }, []);

  // Process data for dashboard metrics
  const activeFarmers = farmers.filter(f => f.trees > 0).length;
  const pendingVerification = farmers.filter(f => f.trees === 0).length;
  const totalCredits = farmers.reduce((sum, f) => sum + f.credits, 0);

  // Chart data
  const chartData = creditsData.map((value, index) => ({
    week: `W${index + 1}`,
    credits: value
  }));

  const recentLogs = logs.slice(0, 5);
  
  // Mission statistics
  const successfulMissions = 190;
  const failedMissions = 12;
  const highRiskMissions = 100;
  const mediumRiskMissions = 426;
  const lowRiskMissions = 920;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-tactical-bold text-foreground">TACTICAL COMMAND / OVERVIEW</h1>
          <p className="text-muted-foreground font-tactical text-sm">Real-time operational dashboard</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-tactical">
          <div className="w-2 h-2 bg-accent rounded-full animate-tactical-pulse"></div>
          <span className="text-accent">ALL SYSTEMS OPERATIONAL</span>
        </div>
      </div>

      {/* Top Row - Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Farmer Allocation */}
        <div className="panel-tactical p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-tactical-bold text-foreground">AGENT ALLOCATION</h2>
            <Users className="h-5 w-5 text-primary" />
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-tactical text-muted-foreground">Active Field</span>
              <span className="text-xl font-tactical-bold text-accent">{activeFarmers}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-tactical text-muted-foreground">Undercover</span>
              <span className="text-xl font-tactical-bold text-primary">{pendingVerification}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-tactical text-muted-foreground">Training</span>
              <span className="text-xl font-tactical-bold text-muted-foreground">290</span>
            </div>
          </div>
        </div>

        {/* Activity Log */}
        <div className="panel-tactical p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-tactical-bold text-foreground">ACTIVITY LOG</h2>
            <Activity className="h-5 w-5 text-primary" />
          </div>
          
          <div className="space-y-3 max-h-32 overflow-y-auto">
            {recentLogs.map((log, index) => (
              <div key={log.id} className="text-xs font-tactical">
                <div className="flex items-center space-x-2">
                  <span className="text-muted-foreground">{log.timestamp}</span>
                  <div className={`w-1 h-1 rounded-full ${
                    log.type === 'success' ? 'bg-accent' : 
                    log.type === 'warning' ? 'bg-primary' : 
                    log.type === 'error' ? 'bg-destructive' : 'bg-muted-foreground'
                  }`} />
                </div>
                <p className="text-foreground mt-1">{log.message}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Remote Sensing Feed */}
        <div className="panel-tactical p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-tactical-bold text-foreground">ENCRYPTED CHAT ACTIVITY</h2>
            <Satellite className="h-5 w-5 text-primary" />
          </div>
          
          <div className="space-y-3">
            <div className="text-xs font-tactical">
              <div className="text-muted-foreground"># 2025-06-17 14:23 UTC</div>
              <div className="text-accent mt-1">&gt; [AGT:gh0stfire] ::: INIT &gt;&gt; *** loading secure channel</div>
            </div>
            <div className="text-xs font-tactical">
              <div className="text-primary">&gt; CH#2 | 1231.9082464.500...xR3</div>
            </div>
            <div className="text-xs font-tactical">
              <div className="text-accent">&gt; KEY LOCKED</div>
            </div>
            <div className="text-xs font-tactical">
              <div className="text-foreground">&gt; MSG &gt;&gt; "...mission override initiated... awaiting delta node clearance"</div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row - Charts and Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mission Activity Overview */}
        <div className="panel-tactical p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-tactical-bold text-foreground">MISSION ACTIVITY OVERVIEW</h2>
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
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
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mission Information */}
        <div className="panel-tactical p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-tactical-bold text-foreground">MISSION INFORMATION</h2>
            <MapPin className="h-5 w-5 text-primary" />
          </div>
          
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-tactical text-foreground">Successful Missions</span>
                <div className="w-2 h-2 bg-accent rounded-full"></div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-tactical">
                  <span className="text-muted-foreground">High Risk Mission</span>
                  <span className="text-accent">{highRiskMissions}</span>
                </div>
                <div className="flex justify-between text-xs font-tactical">
                  <span className="text-muted-foreground">Medium Risk Mission</span>
                  <span className="text-accent">{mediumRiskMissions}</span>
                </div>
                <div className="flex justify-between text-xs font-tactical">
                  <span className="text-muted-foreground">Low Risk Mission</span>
                  <span className="text-accent">{lowRiskMissions}</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-tactical text-foreground">Failed Missions</span>
                <div className="w-2 h-2 bg-destructive rounded-full"></div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-tactical">
                  <span className="text-muted-foreground">High Risk Mission</span>
                  <span className="text-destructive">190</span>
                </div>
                <div className="flex justify-between text-xs font-tactical">
                  <span className="text-muted-foreground">Medium Risk Mission</span>
                  <span className="text-destructive">426</span>
                </div>
                <div className="flex justify-between text-xs font-tactical">
                  <span className="text-muted-foreground">Low Risk Mission</span>
                  <span className="text-destructive">920</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;