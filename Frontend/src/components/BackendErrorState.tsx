import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface BackendErrorStateProps {
  message: string;
  onRetry: () => void;
  title?: string;
}

export const BackendErrorState = ({
  message,
  onRetry,
  title = 'Could not load data',
}: BackendErrorStateProps) => (
  <Card className="mt-6 border-dashed">
    <CardHeader className="items-center text-center">
      <span className="grid size-10 place-items-center rounded-md bg-destructive/10 text-destructive">
        <AlertTriangle className="size-5" />
      </span>
      <CardTitle className="text-base font-medium">{title}</CardTitle>
      <CardDescription className="max-w-md">{message}</CardDescription>
    </CardHeader>
    <CardContent className="flex justify-center">
      <Button size="sm" variant="outline" onClick={onRetry}>
        <RefreshCw />
        Retry
      </Button>
    </CardContent>
  </Card>
);

