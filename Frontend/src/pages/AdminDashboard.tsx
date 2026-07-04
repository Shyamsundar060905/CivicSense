import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { toast } from 'sonner';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { issueAPI } from '../api/apiClient';
import { BackendErrorState } from '../components/BackendErrorState';
import type { Issue, IssueAnalytics } from '../types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { categoryById, statusLabels } from '../lib/cityData';
import { getApiErrorMessage } from '../lib/apiError';
import { formatDate } from '../lib/utils';

const chartColor = 'var(--foreground)';
const mutedChart = 'var(--muted-foreground)';
const pieColors = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
];

const severityVariant: Record<
  NonNullable<Issue['severityLevel']>,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  low: 'secondary',
  medium: 'outline',
  high: 'default',
  critical: 'destructive',
};

export const AdminDashboard = () => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [analytics, setAnalytics] = useState<IssueAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [issueResponse, analyticsResponse] = await Promise.all([
        issueAPI.listIssues(),
        issueAPI.analytics(),
      ]);
      setIssues(issueResponse.data.issues || []);
      setAnalytics(analyticsResponse.data.analytics);
    } catch (error) {
      console.error('Failed to load admin dashboard:', error);
      const message = getApiErrorMessage(
        error,
        'Failed to load admin dashboard.'
      );
      setError(message);
      toast.error('Could not refresh', {
        description: message,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredIssues = useMemo(
    () =>
      issues.filter((issue) =>
        `${issue.title} ${issue.location} ${issue.department || ''}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [issues, query]
  );

  const updateStatus = async (
    issue: Issue,
    status: 'open' | 'in-progress' | 'closed'
  ) => {
    setUpdatingId(issue._id);
    try {
      await issueAPI.updateStatus(issue._id, {
        status,
        comment: `Status changed to ${statusLabels[status]}.`,
      });
      toast.success('Status updated', {
        description: `${issue.title} is now ${statusLabels[status]}.`,
      });
      await loadData();
    } catch (error) {
      toast.error('Could not update status', {
        description: getApiErrorMessage(error, 'Please try again.'),
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const workflow = {
    open: filteredIssues.filter((issue) => issue.status === 'open'),
    'in-progress': filteredIssues.filter(
      (issue) => issue.status === 'in-progress'
    ),
    closed: filteredIssues.filter((issue) => issue.status === 'closed'),
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6">
        <Skeleton className="h-24" />
        <div className="grid gap-3 lg:grid-cols-3">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <BackendErrorState
          message={error}
          onRetry={loadData}
          title="Could not load admin dashboard"
        />
      </div>
    );
  }

  const totals = analytics?.totals;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Triage incoming reports and update their status.
          </p>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, location, dept."
            className="pl-9 sm:w-72"
          />
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total reports', value: totals?.total ?? 0 },
          { label: 'Active', value: totals?.active ?? 0 },
          { label: 'High risk', value: totals?.highRisk ?? 0 },
          { label: 'Avg severity', value: totals?.avgSeverity ?? 0 },
        ].map((item) => (
          <Card key={item.label} className="gap-1 py-4">
            <CardHeader className="px-4">
              <CardDescription className="text-xs">
                {item.label}
              </CardDescription>
              <CardTitle className="text-2xl tabular-nums">
                {item.value}
              </CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Reports over time</CardTitle>
            <CardDescription>Last 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-60">
              <ResponsiveContainer>
                <AreaChart
                  data={analytics?.trend || []}
                  margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
                >
                  <defs>
                    <linearGradient id="reports" x1="0" x2="0" y1="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={chartColor}
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="100%"
                        stopColor={chartColor}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="day"
                    stroke={mutedChart}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke={mutedChart}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 6,
                      border: '1px solid var(--border)',
                      background: 'var(--popover)',
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="reports"
                    stroke={chartColor}
                    strokeWidth={2}
                    fill="url(#reports)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">By category</CardTitle>
            <CardDescription>Distribution of all reports</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-60">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={analytics?.byCategory || []}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={42}
                    outerRadius={72}
                    stroke="var(--background)"
                  >
                    {(analytics?.byCategory || []).map((_, index) => (
                      <Cell
                        key={index}
                        fill={pieColors[index % pieColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 6,
                      border: '1px solid var(--border)',
                      background: 'var(--popover)',
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Department workload</CardTitle>
          <CardDescription>Open vs. resolved counts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-60">
            <ResponsiveContainer>
              <BarChart
                data={analytics?.byDepartment || []}
                margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
              >
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="department"
                  stroke={mutedChart}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value: string) =>
                    value.length > 16 ? `${value.slice(0, 14)}…` : value
                  }
                />
                <YAxis
                  stroke={mutedChart}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid var(--border)',
                    background: 'var(--popover)',
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="open"
                  fill="var(--muted-foreground)"
                  radius={[2, 2, 0, 0]}
                />
                <Bar
                  dataKey="resolved"
                  fill="var(--foreground)"
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top locations</CardTitle>
            <CardDescription>Most reported neighborhoods</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {(analytics?.hotspots || []).slice(0, 6).map((hotspot) => (
                <li
                  key={hotspot.location}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="line-clamp-1">{hotspot.location}</span>
                  <span className="text-muted-foreground">
                    {hotspot.count} {hotspot.count === 1 ? 'report' : 'reports'}
                  </span>
                </li>
              ))}
              {!analytics?.hotspots?.length && (
                <li className="py-6 text-center text-sm text-muted-foreground">
                  No hotspots yet.
                </li>
              )}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Priority queue</CardTitle>
            <CardDescription>Reports ranked by severity</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {filteredIssues
                .slice()
                .sort((a, b) => (b.severityScore || 0) - (a.severityScore || 0))
                .slice(0, 6)
                .map((issue) => (
                  <li
                    key={issue._id}
                    className="flex items-start justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="line-clamp-1 text-sm font-medium">
                        {issue.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                        {issue.location}
                      </p>
                    </div>
                    <Badge
                      variant={severityVariant[issue.severityLevel || 'medium']}
                      className="shrink-0"
                    >
                      {issue.severityScore || 45}
                    </Badge>
                  </li>
                ))}
              {filteredIssues.length === 0 && (
                <li className="py-6 text-center text-sm text-muted-foreground">
                  No reports match this search.
                </li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Workflow</CardTitle>
          <CardDescription>Move reports through resolution.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 lg:grid-cols-3">
            {(['open', 'in-progress', 'closed'] as const).map((status) => (
              <div key={status} className="rounded-lg border bg-muted/40 p-3">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-medium">
                    {statusLabels[status]}
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    {workflow[status].length}
                  </span>
                </div>
                <div className="space-y-2">
                  {workflow[status].slice(0, 5).map((issue) => (
                    <Card key={issue._id} className="gap-2 p-3 shadow-none">
                      <p className="line-clamp-1 text-sm font-medium">
                        {issue.title}
                      </p>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {categoryById[issue.category]?.name || issue.category} ·{' '}
                        {formatDate(issue.createdAt)}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {status !== 'in-progress' && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={updatingId === issue._id}
                            onClick={() => updateStatus(issue, 'in-progress')}
                          >
                            Start
                          </Button>
                        )}
                        {status !== 'closed' && status !== 'open' && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={updatingId === issue._id}
                            onClick={() => updateStatus(issue, 'closed')}
                          >
                            Resolve
                          </Button>
                        )}
                      </div>
                    </Card>
                  ))}
                  {workflow[status].length === 0 && (
                    <p className="py-3 text-center text-xs text-muted-foreground">
                      Empty
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
