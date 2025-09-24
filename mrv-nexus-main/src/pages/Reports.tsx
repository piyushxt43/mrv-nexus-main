import { useState } from 'react';
import { getFarmers, getLogs, getFieldReports } from '@/utils/localStorage';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FileText, BarChart3, AlertTriangle, TrendingUp, Calendar, Users } from 'lucide-react';

interface ReportData {
  title: string;
  description: string;
  data: any[];
  type: 'table' | 'summary';
}

const Reports = () => {
  const [selectedReport, setSelectedReport] = useState<ReportData | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const farmers = getFarmers();
  const logs = getLogs();
  const fieldReports = getFieldReports();

  // Generate report data
  const generateWeeklySummary = (): ReportData => {
    const activeFarmers = farmers.filter(f => f.trees > 0);
    const totalCredits = farmers.reduce((sum, f) => sum + f.credits, 0);
    const totalTrees = farmers.reduce((sum, f) => sum + f.trees, 0);

    return {
      title: 'Weekly Summary Report',
      description: 'Comprehensive weekly operational overview',
      type: 'summary',
      data: [
        { label: 'Active Agents', value: activeFarmers.length, change: '+5' },
        { label: 'Total Credits', value: totalCredits.toFixed(1), change: '+12.3' },
        { label: 'Trees Planted', value: totalTrees.toLocaleString(), change: '+247' },
        { label: 'Field Reports', value: fieldReports.length, change: '+8' },
        { label: 'Villages Covered', value: new Set(farmers.map(f => f.village)).size, change: '+2' },
        { label: 'Success Rate', value: '94.2%', change: '+2.1%' }
      ]
    };
  };

  const generateVerificationFailures = (): ReportData => {
    const failures = farmers.filter(f => f.trees === 0);
    
    return {
      title: 'Verification Failures',
      description: 'Agents requiring verification or having issues',
      type: 'table',
      data: failures.map(farmer => ({
        agentId: farmer.id,
        name: farmer.name,
        village: farmer.village,
        project: farmer.project,
        landSize: farmer.land,
        issue: 'Pending tree planting verification',
        priority: 'Medium'
      }))
    };
  };

  const generateCreditsByVillage = (): ReportData => {
    const villageStats = farmers.reduce((acc, farmer) => {
      if (!acc[farmer.village]) {
        acc[farmer.village] = { credits: 0, agents: 0, trees: 0 };
      }
      acc[farmer.village].credits += farmer.credits;
      acc[farmer.village].agents += 1;
      acc[farmer.village].trees += farmer.trees;
      return acc;
    }, {} as any);

    return {
      title: 'Credits Earned by Village',
      description: 'Carbon credits breakdown by operational zones',
      type: 'table',
      data: Object.entries(villageStats).map(([village, stats]: [string, any]) => ({
        village,
        agents: stats.agents,
        totalCredits: stats.credits.toFixed(1),
        totalTrees: stats.trees,
        avgCreditsPerAgent: (stats.credits / stats.agents).toFixed(1)
      }))
    };
  };

  const reports = [
    {
      title: 'Weekly Summary',
      description: 'Comprehensive operational overview',
      icon: Calendar,
      color: 'text-primary',
      generator: generateWeeklySummary
    },
    {
      title: 'Verification Failures',
      description: 'Agents requiring attention',
      icon: AlertTriangle,
      color: 'text-destructive',
      generator: generateVerificationFailures
    },
    {
      title: 'Credits by Village',
      description: 'Performance by operational zone',
      icon: TrendingUp,
      color: 'text-accent',
      generator: generateCreditsByVillage
    }
  ];

  const openReport = (generator: () => ReportData) => {
    const reportData = generator();
    setSelectedReport(reportData);
    setIsDialogOpen(true);
  };

  const renderReportContent = (report: ReportData) => {
    if (report.type === 'summary') {
      return (
        <div className="grid grid-cols-2 gap-4">
          {report.data.map((item, index) => (
            <div key={index} className="panel-tactical p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-tactical text-muted-foreground">{item.label}</span>
                <span className="text-xs font-tactical text-accent">{item.change}</span>
              </div>
              <p className="text-2xl font-tactical-bold text-foreground">{item.value}</p>
            </div>
          ))}
        </div>
      );
    } else {
      return (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr className="text-left text-xs font-tactical text-muted-foreground">
                {Object.keys(report.data[0] || {}).map((key) => (
                  <th key={key} className="p-3 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.data.map((row, index) => (
                <tr key={index} className="border-b border-border font-tactical text-sm">
                  {Object.values(row).map((value, i) => (
                    <td key={i} className="p-3 text-foreground">
                      {value as string}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-tactical-bold text-foreground">REPORTS</h1>
          <p className="text-muted-foreground font-tactical text-sm">Operational analytics and intelligence reports</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-tactical">
          <FileText className="h-4 w-4 text-primary" />
          <span className="text-primary">INTELLIGENCE READY</span>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="panel-tactical p-4 text-center">
          <Users className="h-8 w-8 text-primary mx-auto mb-2" />
          <p className="text-xs font-tactical text-muted-foreground">TOTAL AGENTS</p>
          <p className="text-2xl font-tactical-bold text-foreground">{farmers.length}</p>
        </div>
        <div className="panel-tactical p-4 text-center">
          <FileText className="h-8 w-8 text-accent mx-auto mb-2" />
          <p className="text-xs font-tactical text-muted-foreground">FIELD REPORTS</p>
          <p className="text-2xl font-tactical-bold text-foreground">{fieldReports.length}</p>
        </div>
        <div className="panel-tactical p-4 text-center">
          <BarChart3 className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-xs font-tactical text-muted-foreground">LOG ENTRIES</p>
          <p className="text-2xl font-tactical-bold text-foreground">{logs.length}</p>
        </div>
        <div className="panel-tactical p-4 text-center">
          <TrendingUp className="h-8 w-8 text-primary mx-auto mb-2 animate-tactical-glow" />
          <p className="text-xs font-tactical text-muted-foreground">SUCCESS RATE</p>
          <p className="text-2xl font-tactical-bold text-foreground">94.2%</p>
        </div>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reports.map((report, index) => (
          <div key={index} className="panel-tactical p-6 hover:shadow-tactical transition-all duration-300 cursor-pointer group"
               onClick={() => openReport(report.generator)}>
            <div className="flex items-start justify-between mb-4">
              <report.icon className={`h-8 w-8 ${report.color} group-hover:animate-tactical-pulse`} />
              <div className="text-right">
                <span className="text-xs font-tactical text-muted-foreground">CLASSIFIED</span>
              </div>
            </div>
            
            <h3 className="text-lg font-tactical-bold text-foreground mb-2 group-hover:text-primary transition-colors">
              {report.title}
            </h3>
            <p className="text-sm font-tactical text-muted-foreground mb-4">
              {report.description}
            </p>
            
            <div className="flex items-center justify-between">
              <Button className="btn-tactical-ghost group-hover:btn-tactical transition-all">
                Generate Report
              </Button>
              <div className="w-2 h-2 bg-accent rounded-full animate-tactical-pulse"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="panel-tactical p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-tactical-bold text-foreground">RECENT ACTIVITY</h2>
          <BarChart3 className="h-5 w-5 text-primary" />
        </div>
        
        <div className="space-y-3">
          {logs.slice(0, 10).map((log) => (
            <div key={log.id} className="flex items-center justify-between p-3 bg-muted/10 rounded-sm">
              <div className="flex items-center space-x-3">
                <div className={`w-2 h-2 rounded-full ${
                  log.type === 'success' ? 'bg-accent' : 
                  log.type === 'warning' ? 'bg-primary' : 
                  log.type === 'error' ? 'bg-destructive' : 'bg-muted-foreground'
                } animate-tactical-pulse`} />
                <span className="font-tactical text-sm text-foreground">{log.message}</span>
              </div>
              <span className="text-xs font-tactical text-muted-foreground">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Report Detail Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="panel-tactical max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-tactical-bold text-foreground flex items-center space-x-2">
              <FileText className="h-5 w-5 text-primary" />
              <span>{selectedReport?.title}</span>
              <span className="text-xs text-muted-foreground ml-2">CLASSIFIED</span>
            </DialogTitle>
            <p className="text-sm font-tactical text-muted-foreground">{selectedReport?.description}</p>
          </DialogHeader>
          
          {selectedReport && (
            <div className="mt-6">
              {renderReportContent(selectedReport)}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Reports;