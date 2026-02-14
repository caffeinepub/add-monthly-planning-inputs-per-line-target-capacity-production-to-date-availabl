import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MonthlyPlanningEntryPage from './pages/MonthlyPlanningEntryPage';
import MonthlyPlanningSummaryPage from './pages/MonthlyPlanningSummaryPage';
import DashboardPage from './pages/DashboardPage';
import LineNamesPage from './pages/LineNamesPage';
import TimeStudyPage from './pages/TimeStudyPage';
import AdminAccessPage from './pages/AdminAccessPage';
import LoginPage from './pages/LoginPage';
import { Calendar, BarChart3, Settings2, LayoutDashboard, Clock, Shield, Loader2 } from 'lucide-react';
import { TabNavigationProvider } from './contexts/TabNavigationContext';
import { useInternetIdentity } from './hooks/useInternetIdentity';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { identity, isInitializing } = useInternetIdentity();

  const isAuthenticated = !!identity;

  // Show minimal loading state while checking authentication
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-foreground">Production Monitoring</h1>
          <p className="text-muted-foreground mt-1">Monthly Planning & Target Management</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <TabNavigationProvider currentTab={activeTab} onTabChange={setActiveTab}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full max-w-5xl mx-auto grid-cols-6 mb-8">
              <TabsTrigger value="dashboard" className="flex items-center gap-2">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="entry" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Entry
              </TabsTrigger>
              <TabsTrigger value="summary" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Summary
              </TabsTrigger>
              <TabsTrigger value="time-study" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Time Study
              </TabsTrigger>
              <TabsTrigger value="line-names" className="flex items-center gap-2">
                <Settings2 className="h-4 w-4" />
                Line Names
              </TabsTrigger>
              <TabsTrigger value="admin" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Access
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard">
              <DashboardPage />
            </TabsContent>

            <TabsContent value="entry">
              <MonthlyPlanningEntryPage />
            </TabsContent>

            <TabsContent value="summary">
              <MonthlyPlanningSummaryPage />
            </TabsContent>

            <TabsContent value="time-study">
              <TimeStudyPage />
            </TabsContent>

            <TabsContent value="line-names">
              <LineNamesPage />
            </TabsContent>

            <TabsContent value="admin">
              <AdminAccessPage />
            </TabsContent>
          </Tabs>
        </TabNavigationProvider>
      </main>

      <footer className="border-t border-border mt-16 py-6 bg-card">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} Production Monitoring System · Built with ❤️ using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                typeof window !== 'undefined' ? window.location.hostname : 'production-monitor'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:underline font-medium"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
