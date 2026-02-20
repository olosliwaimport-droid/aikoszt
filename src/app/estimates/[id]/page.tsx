'use client';

import { useMemo } from 'react';
import { notFound } from 'next/navigation';
import { useDoc, useCollection, useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection, updateDoc, writeBatch, serverTimestamp, deleteDoc } from 'firebase/firestore';
import AppLayout from '@/components/layout/AppLayout';
import EstimateTable from '@/components/estimate/EstimateTable';
import Toolbar from '@/components/estimate/Toolbar';
import { Estimate, LineItem, UserProfile } from '@/lib/types';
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

  const profileRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: estimate, isLoading: isEstimateLoading } = useDoc<Estimate>(estimateRef);
  const { data: lineItems, isLoading: areLineItemsLoading } = useCollection<LineItem>(lineItemsQuery);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(profileRef);

  const handleSave = async (updatedLineItems: LineItem[], deletedLineItemIds: Set<string>) => {
    if (!estimate || !user || !lineItems) return;

    const newTotalValue = updatedLineItems.reduce((acc, item) => acc + (item.value || 0), 0);
    
    try {
      const batch = writeBatch(firestore);

      const estRef = doc(firestore, 'users', user.uid, 'estimates', estimate.id);
      batch.update(estRef, { 
        totalValue: newTotalValue,
        updatedAt: serverTimestamp()
      });

      updatedLineItems.forEach(item => {
        // For new items, `item.id` will be something like `new-TIMESTAMP`
        const itemRef = item.id.startsWith('new-')
          ? doc(lineItemsQuery) // Create a new doc with a generated ID
          : doc(lineItemsQuery, item.id);
        
        batch.set(itemRef, { 
          ...item,
          id: itemRef.id, // Ensure the ID in the doc matches the ref ID
          userId: user.uid,
          estimateId: estimate.id,
          updatedAt: serverTimestamp(),
          createdAt: item.createdAt || serverTimestamp(),
        }, { merge: true });
      });

      deletedLineItemIds.forEach(id => {
        if (!id.startsWith('new-')) { // Don't try to delete items that were never saved
          const itemRef = doc(lineItemsQuery, id);
          batch.delete(itemRef);
        }
      });

      await batch.commit();

      toast({ title: 'Success', description: 'Estimate saved successfully.' });
    } catch (error: any) {
      console.error("Error saving estimate: ", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save estimate.' });
    }
  };
  
  const isLoading = (isEstimateLoading || areLineItemsLoading || isProfileLoading) && (!estimate || !lineItems || !userProfile);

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
        <Toolbar estimate={estimate} lineItems={lineItems || []} userProfile={userProfile} />
        <div className="flex-1 rounded-lg border bg-card text-card-foreground shadow-sm overflow-hidden">
          <EstimateTable initialLineItems={lineItems || []} onSave={handleSave} estimateId={estimate.id}/>
        </div>
      </div>
    </AppLayout>
  );
}
