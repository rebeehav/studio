'use client';

import { TrendingUp } from 'lucide-react';
import { Pie, PieChart, Cell } from 'recharts';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';

interface ChartData {
  status: string;
  count: number;
  fill: string;
}

interface StatusPieChartProps {
  data: ChartData[];
}

const chartConfig = {
  tasks: {
    label: 'Tasks',
  },
  Completed: {
    label: 'Completed',
    color: 'hsl(var(--chart-2))',
  },
  Pending: {
    label: 'Pending',
    color: 'hsl(var(--chart-5))',
  },
} satisfies ChartConfig;

export function StatusPieChart({ data }: StatusPieChartProps) {
  const totalTasks = data.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>Task Status Breakdown</CardTitle>
        <CardDescription>Pending vs. Completed Tasks</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square h-[250px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={data}
              dataKey="count"
              nameKey="status"
              innerRadius={60}
              strokeWidth={5}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
             <ChartLegend content={<ChartLegendContent nameKey="status" />} />
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 font-medium leading-none">
          Total Tasks Analyzed: {totalTasks}
        </div>
        <div className="leading-none text-muted-foreground">
          A summary of your task completion status.
        </div>
      </CardFooter>
    </Card>
  );
}
