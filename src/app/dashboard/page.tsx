'use client';

import { useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import EstimateList from '@/components/dashboard/EstimateList';
import { ImportDialog } from '@/components/dashboard/ImportDialog';
import { Button } from '@/components/ui/button';
import { UploadCloud } from 'lucide-react';
import { Estimate } from '@/lib/types';
import { DUMMY_ESTIMATES } from '@/lib/dummy-data';

export default function DashboardPage() {
  const [estimates, setEstimates] = useState<Estimate[]>(DUMMY_ESTIMATES);
  const [isImporting, setIsImporting] = useState(false);

  const handleNewEstimate = (newEstimate: Estimate) => {
    setEstimates(prev => [newEstimate, ...prev]);
  };
  
  return (
    <AppLayout title="Dashboard">
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold tracking-tight">Your Estimates</h2>
          <ImportDialog onNewEstimate={handleNewEstimate}>
            <Button>
              <UploadCloud className="mr-2" />
              Intelligent Import
            </Button>
          </ImportDialog>
        </div>
        <div className="flex-1">
          <EstimateList estimates={estimates} />
        </div>
      </div>
    </AppLayout>
  );
}
