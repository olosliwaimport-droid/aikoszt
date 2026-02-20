'use client';

import { useMemo } from 'react';
import { notFound } from 'next/navigation';
import { useDoc, useCollection, useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection, updateDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
import AppLayout from '@/components/layout/AppLayout';
import EstimateTable from '@/components/estimate/EstimateTable';
import Toolbar from '@/components/estimate/Toolbar';
import { Estimate, LineItem } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function EstimateEditorPage({ params }: { params: { id: string } }) {
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const estimateRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'estimates', params.id);
  }, [user, firestore, params.id]);

  const lineItemsQuery = useMemoFirebase(() => {
    if (!estimateRef) return null;
    return collection(estimateRef, 'lineItems');
  }, [estimateRef]);

  const { data: estimate, isLoading: isEstimateLoading } = useDoc<Estimate>(estimateRef);
  const { data: lineItems, isLoading: areLineItemsLoading } = useCollection<LineItem>(lineItemsQuery);

  const handleSave = async (updatedLineItems: LineItem[]) => {
    if (!estimate || !user) return;

    const newTotalValue = updatedLineItems.reduce((acc, item) => acc + (item.value || 0), 0);
    
    try {
      // Use a batch to update estimate and line items atomically
      const batch = writeBatch(firestore);

      // 1. Update the main estimate document
      const estRef = doc(firestore, 'users', user.uid, 'estimates', estimate.id);
      batch.update(estRef, { 
        totalValue: newTotalValue,
        updatedAt: serverTimestamp()
      });

      // 2. Update/Create line items
      updatedLineItems.forEach(item => {
        const itemRef = doc(lineItemsQuery, item.id);
        batch.set(itemRef, { 
          ...item,
          userId: user.uid,
          estimateId: estimate.id,
          updatedAt: serverTimestamp(),
        }, { merge: true });
      });

      // TODO: Handle deleted items. Need to compare initial and updated arrays.
      // For now, we only handle add/update.

      await batch.commit();

      toast({ title: 'Success', description: 'Estimate saved successfully.' });
    } catch (error: any) {
      console.error("Error saving estimate: ", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save estimate.' });
    }
  };
  
  const isLoading = isEstimateLoading || areLineItemsLoading;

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
          <EstimateTable initialLineItems={lineItems || []} onSave={handleSave} estimateId={estimate.id}/>
        </div>
      </div>
    </AppLayout>
  );
}
