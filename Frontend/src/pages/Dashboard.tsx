import { useCallback, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Map, Plus, Search } from 'lucide-react';
import { issueAPI } from '../api/apiClient';
import { BackendErrorState } from '../components/BackendErrorState';
import { IssueCard } from '../components/IssueCard';
import { StatCard } from '../components/StatCard';
import type { Issue } from '../types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { issueCategories, statusLabels } from '../lib/cityData';
import { getApiErrorMessage } from '../lib/apiError';
import { useAuth } from '../context/AuthContext';

const statusFilters: Array<{ value: 'all' | Issue['status']; label: string }> =
  [
    { value: 'all', label: 'All' },
    { value: 'open', label: statusLabels.open },
    { value: 'in-progress', label: statusLabels['in-progress'] },
    { value: 'closed', label: statusLabels.closed },
  ];

export const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | Issue['status']>('all');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const loadIssues = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await issueAPI.listIssues({
        ...(filter !== 'all' ? { status: filter } : {}),
        ...(category !== 'all' ? { category } : {}),
      });
      setIssues(response.data.issues || []);
    } catch (err) {
      console.error('Failed to load issues:', err);
      setError(getApiErrorMessage(err, 'Failed to load reports.'));
    } finally {
      setLoading(false);
    }
  }, [category, filter]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  const stats = {
    total: issues.length,
    open: issues.filter((i) => i.status === 'open').length,
    inProgress: issues.filter((i) => i.status === 'in-progress').length,
    closed: issues.filter((i) => i.status === 'closed').length,
  };

  const filteredIssues = issues.filter((issue) =>
    `${issue.title} ${issue.description} ${issue.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {user?.name ? `Hello, ${user.name.split(' ')[0]}` : 'Reports'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View reports in your area or file a new one.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/map')}>
            <Map />
            Map
          </Button>
          <Button onClick={() => navigate('/create-issue')}>
            <Plus />
            New report
          </Button>
        </div>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total" value={stats.total} />
        <StatCard label="Open" value={stats.open} />
        <StatCard label="In progress" value={stats.inProgress} />
        <StatCard label="Resolved" value={stats.closed} />
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={filter}
          onValueChange={(value) => setFilter(value as typeof filter)}
        >
          <TabsList>
            {statusFilters.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search reports"
            className="pl-9 sm:w-64"
          />
        </div>
      </div>
      <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
        {[{ id: 'all', name: 'All categories' }, ...issueCategories].map(
          (item) => (
            <button
              key={item.id}
              onClick={() => setCategory(item.id)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs transition-colors ${
                category === item.id
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-input bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              {item.name}
            </button>
          )
        )}
      </div>
      {loading ? (
        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-28" />
          ))}
        </div>
      ) : error ? (
        <BackendErrorState message={error} onRetry={loadIssues} />
      ) : filteredIssues.length === 0 ? (
        <Card className="mt-6 border-dashed">
          <CardHeader className="text-center">
            <CardTitle className="text-base font-medium">
              No reports yet
            </CardTitle>
            <CardDescription>
              Nothing matches these filters. File the first one?
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate('/create-issue')}
            >
              <Plus />
              Create report
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          {filteredIssues.map((issue) => (
            <IssueCard key={issue._id} issue={issue} />
          ))}
        </div>
      )}
    </div>
  );
};
