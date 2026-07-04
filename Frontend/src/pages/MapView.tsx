import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
import { issueAPI } from '../api/apiClient';
import { BackendErrorState } from '../components/BackendErrorState';
import type { Issue } from '../types';
import { IssuesMap, hasMapCoordinates } from '../components/IssuesMap';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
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
import { cn } from '@/lib/utils';

const statusFilters: Array<{ value: 'all' | Issue['status']; label: string }> =
  [
    { value: 'all', label: 'All' },
    { value: 'open', label: statusLabels.open },
    { value: 'in-progress', label: statusLabels['in-progress'] },
    { value: 'closed', label: statusLabels.closed },
  ];

const statusBadgeVariant: Record<
  Issue['status'],
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  open: 'destructive',
  'in-progress': 'default',
  closed: 'secondary',
};

export const MapView = () => {
  const navigate = useNavigate();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | Issue['status']>('all');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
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
      console.error('Failed to load issues for map:', err);
      setError(getApiErrorMessage(err, 'Failed to load map reports.'));
    } finally {
      setLoading(false);
    }
  }, [category, filter]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  const filteredIssues = useMemo(() => {
    const withCoords = issues.filter(hasMapCoordinates);
    if (!search.trim()) return withCoords;
    const q = search.toLowerCase();
    return withCoords.filter((issue) =>
      `${issue.title} ${issue.description} ${issue.location}`
        .toLowerCase()
        .includes(q),
    );
  }, [issues, search]);

  useEffect(() => {
    if (
      selectedId &&
      !filteredIssues.some((issue) => issue._id === selectedId)
    ) {
      setSelectedId(null);
    }
  }, [filteredIssues, selectedId]);

  const missingLocationCount =
    issues.length - issues.filter(hasMapCoordinates).length;

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-6xl flex-col px-4 py-4 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Map</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filteredIssues.length} report
            {filteredIssues.length === 1 ? '' : 's'} with location data
            {missingLocationCount > 0 &&
              ` - ${missingLocationCount} without coordinates hidden`}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full bg-red-500" />
            Open
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full bg-blue-500" />
            In progress
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full bg-green-500" />
            Resolved
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
            placeholder="Search on map"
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
              className={cn(
                'shrink-0 rounded-full border px-3 py-1 text-xs transition-colors',
                category === item.id
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-input bg-background text-muted-foreground hover:text-foreground',
              )}
            >
              {item.name}
            </button>
          ),
        )}
      </div>

      <div className="mt-4 grid min-h-0 flex-1 gap-4 lg:grid-cols-[280px_1fr]">
        <Card className="hidden min-h-0 gap-0 py-0 lg:flex lg:flex-col">
          <CardHeader className="border-b px-4 py-3">
            <CardTitle className="text-sm font-medium">Reports</CardTitle>
            <CardDescription className="text-xs">
              Click a row to focus the map
            </CardDescription>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 overflow-y-auto p-0">
            {loading ? (
              <div className="space-y-2 p-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : error ? (
              <p className="p-4 text-center text-sm text-muted-foreground">
                Reports could not be loaded.
              </p>
            ) : filteredIssues.length === 0 ? (
              <p className="p-4 text-center text-sm text-muted-foreground">
                No reports with map locations match these filters.
              </p>
            ) : (
              <ul className="divide-y">
                {filteredIssues.map((issue) => (
                  <li key={issue._id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(issue._id)}
                      className={cn(
                        'w-full px-4 py-3 text-left transition-colors hover:bg-muted/50',
                        selectedId === issue._id && 'bg-muted',
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="line-clamp-1 text-sm font-medium">
                          {issue.title}
                        </p>
                        <Badge
                          variant={statusBadgeVariant[issue.status]}
                          className="shrink-0"
                        >
                          {statusLabels[issue.status]}
                        </Badge>
                      </div>
                      <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                        {issue.location}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="relative min-h-[420px] flex-1 lg:min-h-0">
          {loading ? (
            <Skeleton className="h-full min-h-[420px] rounded-lg" />
          ) : error ? (
            <BackendErrorState
              message={error}
              onRetry={loadIssues}
              title="Could not load map reports"
            />
          ) : filteredIssues.length === 0 ? (
            <Card className="flex h-full min-h-[420px] items-center justify-center border-dashed">
              <CardContent className="text-center">
                <MapPin className="mx-auto mb-2 size-8 text-muted-foreground" />
                <p className="text-sm font-medium">
                  Nothing to show on the map
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Reports need a pinned location when filed.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-4"
                  onClick={() => navigate('/create-issue')}
                >
                  File a report
                </Button>
              </CardContent>
            </Card>
          ) : (
            <IssuesMap
              issues={filteredIssues}
              selectedId={selectedId}
              onSelect={(issue) => setSelectedId(issue._id)}
              className="h-full min-h-[420px]"
            />
          )}
        </div>
      </div>
    </div>
  );
};
