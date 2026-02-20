'use client';

import { useState, useEffect } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { doc, onSnapshot, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import { firestore } from '@/firebase';
import AppLayout from '@/components/layout/AppLayout';
import EstimateTable from '@/components/estimate/EstimateTable';
import { Estimate, EstimateItem } from '@/lib/types';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { PlusIcon, TrashIcon } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function EstimateEditorPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { user } = useAuth();
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const estimateRef = doc(firestore, 'users', user.uid, 'estimates', params.id);
    
    const unsubscribe = onSnapshot(estimateRef, (snapshot) => {
      if (snapshot.exists()) {
        setEstimate({ id: snapshot.id, ...snapshot.data() } as Estimate);
      } else {
        toast.error("Estimate not found.");
        notFound();
      }
      setLoading(false);
    }, (error) => {
      toast.error("Failed to fetch estimate.");
      console.error(error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, params.id]);

  const handleUpdateItem = async (updatedItem: EstimateItem) => {
    if (!estimate || !user) return;
    const updatedItems = estimate.items.map(item => item.id === updatedItem.id ? updatedItem : item);
    const estimateRef = doc(firestore, 'users', user.uid, 'estimates', params.id);
    try {
      await updateDoc(estimateRef, { items: updatedItems });
      toast.success("Item updated!");
    } catch (error) {
      toast.error("Failed to update item.");
    }
  };

  const handleAddItem = async () => {
    if (!estimate || !user) return;
    const newItem: EstimateItem = {
      id: uuidv4(),
      pos: estimate.items.length + 1,
      description: "New Item",
      quantity: 1,
      unit: "szt.",
      price: 0,
      total: 0,
    };
    const updatedItems = [...estimate.items, newItem];
    const estimateRef = doc(firestore, 'users', user.uid, 'estimates', params.id);
    try {
      await updateDoc(estimateRef, { items: updatedItems });
      toast.success("Item added!");
    } catch (error) {
      toast.error("Failed to add item.");
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!estimate || !user) return;
    const updatedItems = estimate.items.filter(item => item.id !== itemId);
    const estimateRef = doc(firestore, 'users', user.uid, 'estimates', params.id);
    try {
      await updateDoc(estimateRef, { items: updatedItems });
      toast.warning("Item removed!");
    } catch (error) {
      toast.error("Failed to remove item.");
    }
  };

  const handleDeleteEstimate = async () => {
    if (!user) return;
    if (!confirm("Are you sure you want to delete this entire estimate?")) return;
    
    const estimateRef = doc(firestore, 'users', user.uid, 'estimates', params.id);
    try {
      await deleteDoc(estimateRef);
      toast.success("Estimate deleted.");
      router.push('/dashboard');
    } catch (error) {
      toast.error("Failed to delete estimate.");
    }
  };

  if (loading) {
    return (
      <AppLayout title="Loading...">
        <div className="space-y-4">
          <Skeleton className="h-10 w-1/4" />
          <Skeleton className="h-64 w-full" />
        </div>
      </AppLayout>
    );
  }

  if (!estimate) {
    return notFound();
  }

  return (
    <AppLayout title={`Edit: ${estimate.fileName}`}>
      <div className="space-y-6">
        <div className="flex justify-end gap-2">
            <Button onClick={handleAddItem} variant="outline">
                <PlusIcon className="h-4 w-4 mr-2"/> Add Item
            </Button>
            <Button onClick={handleDeleteEstimate} variant="destructive">
                <TrashIcon className="h-4 w-4 mr-2"/> Delete Estimate
            </Button>
        </div>
        <EstimateTable 
            estimate={estimate} 
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
        />
      </div>
    </AppLayout>
  );
}
