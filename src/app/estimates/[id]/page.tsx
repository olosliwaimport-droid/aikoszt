'use client';

import { useState, useEffect } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import EstimateTable from '@/components/estimate/EstimateTable';
import Toolbar from '@/components/estimate/Toolbar';
import { Estimate, LineItem } from '@/lib/types';
import { DUMMY_ESTIMATES } from '@/lib/dummy-data';
import { notFound } from 'next/navigation';
import { saveEstimate } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function EstimateEditorPage({ params }: { params: { id: string } }) {
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // In a real app, you would fetch this data from your database (e.g., Firestore)
    const foundEstimate = DUMMY_ESTIMATES.find((e) => e.id === params.id);
    if (foundEstimate) {
      setEstimate(foundEstimate);
    } else {
        // Mock finding an estimate from an import that isn't in dummy data
        if (params.id.startsWith('mock-')) {
            const tempEstimate: Estimate = {
                id: params.id,
                name: 'Newly Imported Estimate',
                status: 'Draft',
                totalValue: 0,
                createdAt: new Date().toISOString(),
                lineItems: [],
            };
            setEstimate(tempEstimate);
        } else {
            // For any other case, we could redirect to a 404 page
        }
    }
    setIsLoading(false);
  }, [params.id]);

  const handleSave = async (updatedLineItems: LineItem[]) => {
    if (!estimate) return;

    const newTotalValue = updatedLineItems.reduce((acc, item) => acc + (item.value || 0), 0);
    const updatedEstimate = { ...estimate, lineItems: updatedLineItems, totalValue: newTotalValue };
    
    setEstimate(updatedEstimate);

    const result = await saveEstimate(updatedEstimate);
    if (result.success) {
      toast({ title: 'Success', description: result.message });
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error });
    }
  };
  
  if (isLoading) {
    return (
        <AppLayout title="Loading...">
            <div className="space-y-4">
                <Skeleton className="h-10 w-1/4" />
                <Skeleton className="h-96 w-full" />
            </div>
        </AppLayout>
    );
  }

  if (!estimate) {
    notFound();
  }

  return (
    <AppLayout title={estimate.name}>
      <div className="flex flex-col h-full space-y-4">
        <Toolbar estimate={estimate} />
        <div className="flex-1 rounded-lg border bg-card text-card-foreground shadow-sm overflow-hidden">
          <EstimateTable initialLineItems={estimate.lineItems} onSave={handleSave} />
        </div>
      </div>
    </AppLayout>
  );
}
