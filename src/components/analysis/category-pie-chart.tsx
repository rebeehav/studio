'use client';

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
  category: string;
  count: number;
  fill: string;
}

interface CategoryPieChartProps {
  data: ChartData[];
}

const chartConfig = {
  tasks: {
    label: 'Tasks',
  },
  Work: {
    label: 'Work',
    color: 'hsl(var(--chart-1))',
  },
  Personal: {
    label: 'Personal',
    color: 'hsl(var(--chart-3))',
  },
} satisfies ChartConfig;

export function CategoryPieChart({ data }: CategoryPieChartProps) {
    const totalTasks = data.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>Task Category Distribution</CardTitle>
        <CardDescription>Work vs. Personal Tasks</CardDescription>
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
              nameKey="category"
              innerRadius={60}
              strokeWidth={5}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <ChartLegend content={<ChartLegendContent nameKey="category" />} />
          </PieChart>
        </ChartContainer>
      </CardContent>
       <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 font-medium leading-none">
          Total Tasks Analyzed: {totalTasks}
        </div>
        <div className="leading-none text-muted-foreground">
          How your tasks are distributed across categories.
        </div>
      </CardFooter>
    </Card>
  );
}
