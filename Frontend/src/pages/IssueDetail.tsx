import { useCallback, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, ThumbsUp } from 'lucide-react';
import { toast } from 'sonner';
import { issueAPI } from '../api/apiClient';
import { BackendErrorState } from '../components/BackendErrorState';
import { IssueMap } from '../components/IssueMap';
import type { Issue } from '../types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { categoryById, statusLabels } from '../lib/cityData';
import { getApiErrorMessage } from '../lib/apiError';
import { formatDate } from '../lib/utils';

const statusVariant: Record<
  Issue['status'],
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  open: 'destructive',
  'in-progress': 'default',
  closed: 'secondary',
};

export const IssueDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [upvoting, setUpvoting] = useState(false);
  const [error, setError] = useState('');

  const loadIssue = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError('');
      const response = await issueAPI.getIssue(id);
      setIssue(response.data.issue);
    } catch (err) {
      console.error('Failed to load issue:', err);
      setIssue(null);
      setError(getApiErrorMessage(err, 'Failed to load this report.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIssue();
  }, [loadIssue]);

  const handleUpvote = async () => {
    if (!issue) return;
    setUpvoting(true);
    try {
      const response = await issueAPI.upvote(issue._id);
      setIssue({ ...issue, upvotes: response.data.upvotes });
      toast.success('Thanks', {
        description: 'We added your vote to this report.',
      });
    } catch (err) {
      toast.error('Could not upvote', {
        description: getApiErrorMessage(err, 'Please try again.'),
      });
    } finally {
      setUpvoting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <BackendErrorState
          message={error}
          onRetry={loadIssue}
          title="Could not load report"
        />
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <p className="mb-3 text-sm text-muted-foreground">Report not found.</p>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>
            Back to reports
          </Button>
        </div>
      </div>
    );
  }

  const timeline =
    issue.timeline && issue.timeline.length > 0
      ? issue.timeline
      : [
          {
            status: issue.status,
            message: 'Report received.',
            actor: 'System',
            createdAt: issue.createdAt,
          },
        ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('/dashboard')}
        className="-ml-2"
      >
        <ArrowLeft />
        Back
      </Button>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid gap-4">
          <Card className="gap-0 overflow-hidden p-0">
            {issue.images?.[0] && (
              <img
                src={issue.images[0]}
                alt=""
                className="h-72 w-full object-cover"
              />
            )}
            <div className="grid gap-3 p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant={statusVariant[issue.status]}>
                  {statusLabels[issue.status]}
                </Badge>
                <span className="text-muted-foreground">
                  {categoryById[issue.category]?.name || issue.category}
                </span>
                <span className="text-muted-foreground/60">·</span>
                <span className="text-muted-foreground">
                  {formatDate(issue.createdAt)}
                </span>
              </div>

              <h1 className="text-xl font-semibold tracking-tight">
                {issue.title}
              </h1>

              <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                {issue.description}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="size-4" />
                <span>{issue.location}</span>
              </div>

              <Separator />

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleUpvote}
                  disabled={upvoting}
                >
                  <ThumbsUp />
                  Upvote ({issue.upvotes || 0})
                </Button>
              </div>
            </div>
          </Card>

          {issue.images && issue.images.length > 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Photos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-2">
                  {issue.images.slice(1).map((image, idx) => (
                    <img
                      key={image}
                      src={image}
                      alt={`Photo ${idx + 2}`}
                      className="h-24 w-full rounded-md object-cover"
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {issue.latitude && issue.longitude && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Location</CardTitle>
              </CardHeader>
              <CardContent>
                <IssueMap
                  latitude={issue.latitude}
                  longitude={issue.longitude}
                  title={issue.title}
                  location={issue.location}
                />
              </CardContent>
            </Card>
          )}
        </div>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Department</dt>
                  <dd className="text-right">{issue.department || '—'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Priority</dt>
                  <dd className="text-right capitalize">{issue.priority}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Severity</dt>
                  <dd className="text-right">
                    {issue.severityScore ?? '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Est. resolution</dt>
                  <dd className="text-right">
                    {issue.estimatedResolutionHours
                      ? `~${issue.estimatedResolutionHours}h`
                      : '—'}
                  </dd>
                </div>
              </dl>
              {issue.aiSummary && (
                <>
                  <Separator className="my-3" />
                  <p className="text-sm leading-6 text-muted-foreground">
                    {issue.aiSummary}
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="grid gap-3">
                {timeline.map((item, index) => (
                  <li
                    key={`${item.createdAt}-${index}`}
                    className="flex gap-3 text-sm"
                  >
                    <div className="relative">
                      <div className="mt-1 size-2 rounded-full bg-muted-foreground/60" />
                      {index !== timeline.length - 1 && (
                        <div className="absolute left-1/2 top-3 h-full w-px -translate-x-1/2 bg-border" />
                      )}
                    </div>
                    <div>
                      <p>{item.message}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.actor} · {formatDate(item.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
