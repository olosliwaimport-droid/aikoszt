'use client';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, MoreHorizontal } from 'lucide-react';
import { Estimate } from '@/lib/types';
import { format } from 'date-fns';

const EstimateList = ({ estimates }: { estimates: Estimate[] }) => {
  if (estimates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20">
        <FileText className="h-16 w-16 text-muted-foreground/50 mb-4" />
        <h3 className="text-xl font-semibold text-muted-foreground">No Estimates Yet</h3>
        <p className="text-muted-foreground/80">Use the "Import" button to get started.</p>
      </div>
    );
  }

  const getStatusVariant = (status: Estimate['status']) => {
    switch (status) {
      case 'Approved':
        return 'default';
      case 'Sent':
        return 'secondary';
      case 'Draft':
      default:
        return 'outline';
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {estimates.map((estimate) => (
        <Card key={estimate.id} className="flex flex-col transition-all hover:shadow-lg hover:shadow-primary/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-medium truncate">{estimate.name}</CardTitle>
            <Badge variant={getStatusVariant(estimate.status)}>{estimate.status}</Badge>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="text-2xl font-bold">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(estimate.totalValue)}
            </div>
            <p className="text-xs text-muted-foreground">
              {estimate.createdAt ? `Created on ${format(estimate.createdAt.toDate(), 'MMM d, yyyy')}` : ''}
            </p>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button asChild variant="outline">
              <Link href={`/estimates/${estimate.id}`}>Edit</Link>
            </Button>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
};

export default EstimateList;
