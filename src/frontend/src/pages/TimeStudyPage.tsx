import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MonthlyPlanningLayout from '@/components/monthly-planning/MonthlyPlanningLayout';
import TimeStudyUploadView from './time-study/TimeStudyUploadView';
import DailyDowntimeAnalysisView from './time-study/DailyDowntimeAnalysisView';
import { Upload, BarChart2 } from 'lucide-react';

export default function TimeStudyPage() {
  const [activeView, setActiveView] = useState('upload');

  return (
    <MonthlyPlanningLayout
      title="Time Study"
      description="Upload operator downtime data and analyze daily downtime by shift"
    >
      <Tabs value={activeView} onValueChange={setActiveView} className="w-full">
        <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-6">
          <TabsTrigger value="upload" className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Upload
          </TabsTrigger>
          <TabsTrigger value="analysis" className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4" />
            Daily Analysis
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <TimeStudyUploadView />
        </TabsContent>

        <TabsContent value="analysis">
          <DailyDowntimeAnalysisView />
        </TabsContent>
      </Tabs>
    </MonthlyPlanningLayout>
  );
}
