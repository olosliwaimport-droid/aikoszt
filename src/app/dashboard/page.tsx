'use client';

import { useState, useEffect } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { ImportDialog } from '@/components/dashboard/ImportDialog';
import { Button } from '@/components/ui/button';
import { UploadCloud, FileText } from 'lucide-react';
import type { Estimate } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { firestore } from '@/firebase'; // Corrected path
import EstimateTable from '@/components/estimate/EstimateTable';

// Main Dashboard Component
export default function DashboardPage() {
  const { user } = useAuth();
  const [estimates, setEstimates] = useState<Estimate[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch estimates from Firestore when the component mounts
  useEffect(() => {
    if (!user) return;

    const estimatesQuery = query(
      collection(firestore, 'users', user.uid, 'estimates'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(estimatesQuery, (snapshot) => {
      const estimatesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Estimate[];
      setEstimates(estimatesData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching estimates:", error);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [user]);

  // Callback for when a new estimate is created
  const handleNewEstimate = (newEstimate: Estimate) => {
    // The onSnapshot listener will automatically update the UI
  };

  return (
    <AppLayout title="Pulpit">
      <div className="flex flex-col h-full space-y-8">
        <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">Twoje Kosztorysy</h1>
            <ImportDialog onNewEstimate={handleNewEstimate}>
              <Button>
                <UploadCloud className="mr-2 h-5 w-5" />
                Importuj z PDF
              </Button>
            </ImportDialog>
        </div>

        {loading ? (
          <p>Wczytywanie kosztorysów...</p>
        ) : estimates.length > 0 ? (
          // Display the most recent estimate table
          <EstimateTable estimate={estimates[0]} />
        ) : (
          // Placeholder when no estimates are available
          <div className="text-center p-12 rounded-lg bg-card border border-dashed shadow-sm">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">Brak kosztorysów</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Zacznij od zaimportowania swojego pierwszego kosztorysu w formacie PDF.
            </p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
