import type { ReactNode } from 'react';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface StatCardProps {
  icon?: ReactNode;
  label: string;
  value: number | string;
  helper?: string;
}

export const StatCard = ({ icon, label, value, helper }: StatCardProps) => {
  return (
    <Card className="gap-1 py-4">
      <CardHeader className="px-4">
        <CardDescription className="flex items-center gap-1.5 text-xs">
          {icon}
          {label}
        </CardDescription>
        <CardTitle className="text-2xl tabular-nums">{value}</CardTitle>
        {helper && (
          <p className="text-xs text-muted-foreground">{helper}</p>
        )}
      </CardHeader>
    </Card>
  );
};
