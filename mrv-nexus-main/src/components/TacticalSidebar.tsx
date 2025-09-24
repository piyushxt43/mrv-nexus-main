import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  BarChart3,
  Users,
  MapPin,
  Satellite,
  Coins,
  FileText,
  Settings,
  Menu,
  X,
  Shield,
  ClipboardList,
  Map
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: 'Dashboard', href: '/', icon: BarChart3 },
  { name: 'Farmer Network', href: '/farmers', icon: Users },
  { name: 'Field Operations', href: '/field-ops', icon: MapPin },
  { name: 'Field Report', href: '/field-report', icon: ClipboardList },
  { name: 'Map Viewer', href: '/map-viewer', icon: Map },
  { name: 'Remote Sensing', href: '/remote-sensing', icon: Satellite },
  { name: 'Carbon Credits', href: '/carbon-credits', icon: Coins },
  { name: 'Reports', href: '/reports', icon: FileText },
  { name: 'Settings', href: '/settings', icon: Settings },
];

interface TacticalSidebarProps {
  className?: string;
}

export function TacticalSidebar({ className }: TacticalSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <div className={cn(
      "flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300",
      collapsed ? "w-16" : "w-64",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6 text-sidebar-primary animate-tactical-pulse" />
            <div>
              <h1 className="font-tactical-bold text-sm text-sidebar-foreground">🌱 MRV OPS</h1>
              <p className="text-xs text-sidebar-foreground/60 font-tactical">v1.0.0 CLASSIFIED</p>
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 hover:bg-sidebar-accent rounded-sm transition-colors"
        >
          {collapsed ? (
            <Menu className="h-4 w-4 text-sidebar-foreground" />
          ) : (
            <X className="h-4 w-4 text-sidebar-foreground" />
          )}
        </button>
      </div>

      {/* System Status */}
      <div className="p-4 border-b border-sidebar-border">
        {!collapsed ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-tactical">
              <span className="text-sidebar-foreground/80">SYSTEM STATUS</span>
              <span className="text-accent animate-tactical-pulse">ONLINE</span>
            </div>
            <div className="text-xs text-sidebar-foreground/60 space-y-1">
              <div className="flex justify-between">
                <span>UPTIME:</span>
                <span className="font-tactical">72:14:33</span>
              </div>
              <div className="flex justify-between">
                <span>AGENTS:</span>
                <span className="font-tactical">847 ACTIVE</span>
              </div>
              <div className="flex justify-between">
                <span>MISSIONS:</span>
                <span className="font-tactical">23 ONGOING</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-2 h-2 bg-accent rounded-full animate-tactical-pulse"></div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 space-y-1">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  "flex items-center px-3 py-2 text-sm font-tactical rounded-sm transition-all duration-200 group",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-tactical animate-tactical-glow"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )
              }
            >
              <item.icon className={cn(
                "h-4 w-4 transition-colors",
                collapsed ? "mx-auto" : "mr-3"
              )} />
              {!collapsed && (
                <span className="truncate">{item.name}</span>
              )}
              {!collapsed && isActive && (
                <div className="ml-auto w-1 h-1 bg-sidebar-primary-foreground rounded-full animate-tactical-pulse"></div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border">
        {!collapsed ? (
          <div className="text-xs text-sidebar-foreground/60 font-tactical text-center">
            <div>TACTICAL COMMAND</div>
            <div className="text-sidebar-primary">SECURITY LEVEL: ALPHA</div>
          </div>
        ) : (
          <div className="flex justify-center">
            <Shield className="h-4 w-4 text-sidebar-primary animate-tactical-pulse" />
          </div>
        )}
      </div>
    </div>
  );
}