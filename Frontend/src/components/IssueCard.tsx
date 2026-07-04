import { useNavigate } from 'react-router-dom';
import { MapPin, ThumbsUp } from 'lucide-react';
import type { Issue } from '../types';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { categoryById, statusLabels } from '../lib/cityData';
import { formatDate } from '../lib/utils';
import { cn } from '@/lib/utils';

interface IssueCardProps {
  issue: Issue;
}

const statusVariant: Record<
  Issue['status'],
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  open: 'destructive',
  'in-progress': 'default',
  closed: 'secondary',
};

export const IssueCard = ({ issue }: IssueCardProps) => {
  const navigate = useNavigate();
  const category = categoryById[issue.category] || categoryById.other;

  return (
    <Card
      onClick={() => navigate(`/issue/${issue._id}`)}
      className={cn(
        'flex-row gap-4 p-3 transition-colors',
        'cursor-pointer hover:border-foreground/20'
      )}
    >
      {issue.images?.[0] ? (
        <img
          src={issue.images[0]}
          alt=""
          className="size-20 shrink-0 rounded-md object-cover"
        />
      ) : (
        <div className="size-20 shrink-0 rounded-md bg-muted" />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{category.name}</p>
            <h3 className="mt-0.5 line-clamp-1 text-sm font-medium">
              {issue.title}
            </h3>
          </div>
          <Badge variant={statusVariant[issue.status]} className="shrink-0">
            {statusLabels[issue.status]}
          </Badge>
        </div>

        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {issue.description}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" />
            <span className="line-clamp-1 max-w-[200px]">{issue.location}</span>
          </span>
          <span>{formatDate(issue.createdAt)}</span>
          {(issue.upvotes || 0) > 0 && (
            <span className="inline-flex items-center gap-1">
              <ThumbsUp className="size-3.5" />
              {issue.upvotes}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
};
