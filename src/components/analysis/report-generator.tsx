'use client';

import { useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { generateProductivityReport, type ProductivityReportOutput } from '@/ai/flows/generate-productivity-report';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2 } from 'lucide-react';
import { Task } from '@/types/task';
import { StatusPieChart } from './status-pie-chart';
import { CategoryPieChart } from './category-pie-chart';
import { CompletionBarChart } from './completion-bar-chart';

type TimeRange = 'daily' | 'weekly' | 'monthly';

interface ReportGeneratorProps {
  tasks: Task[];
}

export function ReportGenerator({ tasks }: ReportGeneratorProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [timeRange, setTimeRange] = useState<TimeRange>('weekly');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<ProductivityReportOutput | null>(null);

  const handleGenerateReport = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to generate a report.',
      });
      return;
    }

    setLoading(true);
    setReportData(null);

    try {
      // Convert Timestamps to ISO strings for serialization
      const serializableTasks = tasks.map(task => ({
        ...task,
        dueDateTime: task.dueDateTime.toDate().toISOString(),
        createdAt: task.createdAt.toDate().toISOString(),
        updatedAt: task.updatedAt.toDate().toISOString(),
      }));

      const result = await generateProductivityReport({
        timeRange,
        userId: user.uid,
        tasks: serializableTasks,
      });
      setReportData(result);
    } catch (error) {
      console.error('Failed to generate report:', error);
      toast({
        variant: 'destructive',
        title: 'Report Generation Failed',
        description: error instanceof Error ? error.message : 'An unexpected error occurred.',
      });
    } finally {
      setLoading(false);
    }
  };

  const hasChartData =
    reportData &&
    (reportData.statusChartData?.length > 0 ||
      reportData.categoryChartData?.length > 0 ||
      reportData.completionChartData?.length > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <Select value={timeRange} onValueChange={(value: TimeRange) => setTimeRange(value)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Select time range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={handleGenerateReport} disabled={loading || tasks.length === 0} className="w-full sm:w-auto bg-primary hover:bg-primary/90">
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          Generate Report
        </Button>
      </div>
      
      {tasks.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted bg-background p-12 text-center">
          <p className="mt-2 text-sm text-muted-foreground">
            You don't have any tasks to analyze. Create some tasks first.
          </p>
        </div>
      )}


      {loading && (
        <div className="flex items-center justify-center rounded-lg border border-dashed p-12">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
            <p className="mt-4 text-sm text-muted-foreground">
              Analyzing your tasks and generating insights...
            </p>
          </div>
        </div>
      )}

      {reportData && (
        <div className="space-y-8">
          {hasChartData && (
             <Card>
                <CardHeader>
                  <CardTitle>Visual Insights</CardTitle>
                  <CardDescription>A visual breakdown of your tasks for the selected period.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-8 sm:grid-cols-1 lg:grid-cols-2">
                   {reportData.statusChartData && reportData.statusChartData.length > 0 && <StatusPieChart data={reportData.statusChartData} />}
                   {reportData.categoryChartData && reportData.categoryChartData.length > 0 && <CategoryPieChart data={reportData.categoryChartData} />}
                </CardContent>
                {reportData.completionChartData && reportData.completionChartData.length > 0 && (
                  <CardContent>
                    <CompletionBarChart data={reportData.completionChartData} />
                  </CardContent>
                )}
             </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Your Productivity Report</CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="prose prose-sm max-w-none whitespace-pre-wrap rounded-md bg-secondary/50 p-4"
                dangerouslySetInnerHTML={{ __html: reportData.report.replace(/\\n/g, '<br />') }}
              />
            </CardContent>
            <CardFooter>
              <p className="text-xs text-muted-foreground">
                This report was generated by AI. Use it as a guide to improve your productivity.
              </p>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}
