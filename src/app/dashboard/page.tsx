'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import AppLayout from '@/components/layout/AppLayout';
import EstimateList from '@/components/dashboard/EstimateList';
import { ImportDialog } from '@/components/dashboard/ImportDialog';
import { Button } from '@/components/ui/button';
import { UploadCloud, PlusCircle, Loader2 } from 'lucide-react';
import { Estimate } from '@/lib/types';
import { useCollection, useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, addDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export default function DashboardPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);

  const estimatesQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, 'users', user.uid, 'estimates'),
      orderBy('createdAt', 'desc')
    );
  }, [user, firestore]);

  const { data: estimates, isLoading } = useCollection<Estimate>(estimatesQuery);

  const handleNewEstimate = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to create an estimate.',
      });
      return;
    }
    setIsCreating(true);
    try {
      const estimatesCollection = collection(firestore, 'users', user.uid, 'estimates');
      const newEstimateData = {
        name: 'Untitled Estimate',
        status: 'Draft' as const,
        totalValue: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        userId: user.uid,
      };
      const newEstimateRef = await addDoc(estimatesCollection, newEstimateData);
      await updateDoc(newEstimateRef, { id: newEstimateRef.id });
      router.push(`/estimates/${newEstimateRef.id}`);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: `Failed to create new estimate: ${error.message}`,
      });
    } finally {
      setIsCreating(false);
    }
  };

  if (isLoading && !estimates) {
    return (
      <AppLayout title="Dashboard">
         <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold tracking-tight">Your Estimates</h2>
          <Skeleton className="h-10 w-64" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Dashboard">
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between mb-6 gap-2">
          <h2 className="text-2xl font-bold tracking-tight">Your Estimates</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleNewEstimate} disabled={isCreating}>
              {isCreating ? <Loader2 className="mr-2" /> : <PlusCircle className="mr-2" />}
              New Estimate
            </Button>
            <ImportDialog>
              <Button>
                <UploadCloud className="mr-2" />
                Import Estimate
              </Button>
            </ImportDialog>
          </div>
        </div>
        <div className="flex-1">
          <EstimateList estimates={estimates || []} />
        </div>
      </div>
    </AppLayout>
  );
}
