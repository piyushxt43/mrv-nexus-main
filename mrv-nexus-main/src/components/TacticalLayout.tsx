import { ReactNode } from 'react';
import { TacticalSidebar } from './TacticalSidebar';
import { motion } from 'framer-motion';

interface TacticalLayoutProps {
  children: ReactNode;
}

export function TacticalLayout({ children }: TacticalLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex w-full">
      <TacticalSidebar />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Status Bar */}
        <div className="bg-card border-b border-border px-6 py-2 flex items-center justify-between">
          <div className="flex items-center space-x-6 text-xs font-tactical">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-accent rounded-full animate-tactical-pulse"></div>
              <span className="text-foreground/80">TACTICAL COMMAND ACTIVE</span>
            </div>
            <div className="text-muted-foreground">
              LAST UPDATE: {new Date().toLocaleString('en-GB', { 
                day: '2-digit', 
                month: '2-digit', 
                year: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit' 
              })} UTC
            </div>
          </div>
          
          <div className="flex items-center space-x-4 text-xs font-tactical">
            <div className="text-muted-foreground">OPERATOR: ADMIN_001</div>
            <div className="w-2 h-2 bg-primary rounded-full animate-tactical-glow"></div>
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}