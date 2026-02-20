'use client';

import { useMemo } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import EstimateList from '@/components/dashboard/EstimateList';
import { ImportDialog } from '@/components/dashboard/ImportDialog';
import { Button } from '@/components/ui/button';
import { UploadCloud } from 'lucide-react';
import { Estimate } from '@/lib/types';
import { useCollection, useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const estimatesQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    // Note: The path now includes the user's UID
    return query(
      collection(firestore, 'users', user.uid, 'estimates'),
      orderBy('createdAt', 'desc')
    );
  }, [user, firestore]);

  const { data: estimates, isLoading } = useCollection<Estimate>(estimatesQuery);

  if (isLoading && !estimates) {
    return (
      <AppLayout title="Dashboard">
         <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold tracking-tight">Your Estimates</h2>
          <Skeleton className="h-10 w-36" />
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
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold tracking-tight">Your Estimates</h2>
          <ImportDialog>
            <Button>
              <UploadCloud className="mr-2" />
              Import PDF
            </Button>
          </ImportDialog>
        </div>
        <div className="flex-1">
          <EstimateList estimates={estimates || []} />
        </div>
      </div>
    </AppLayout>
  );
}
