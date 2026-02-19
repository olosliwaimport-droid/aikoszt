'use client';
import { Estimate } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileDown, Share2 } from 'lucide-react';

const Toolbar = ({ estimate }: { estimate: Estimate }) => {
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
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Total Value</span>
                <span className="text-3xl font-bold tracking-tight">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(estimate.totalValue)}
                </span>
            </div>
            <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge variant={getStatusVariant(estimate.status)} className="text-lg h-9 w-24 justify-center">
                {estimate.status}
                </Badge>
            </div>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline"><Share2 className="mr-2 h-4 w-4"/> Share</Button>
            <Button><FileDown className="mr-2 h-4 w-4" /> Export PDF</Button>
        </div>
    </div>
  );
};
export default Toolbar;
