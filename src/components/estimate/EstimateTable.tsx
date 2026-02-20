'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, ImagePlus, PlusCircle, Save } from 'lucide-react';
import { LineItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { CameraDialog } from './CameraDialog';
import { useFirestore, useUser, updateDocumentNonBlocking } from '@/firebase';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

interface EstimateTableProps {
  initialLineItems: LineItem[];
  onSave: (lineItems: LineItem[]) => void;
  estimateId: string;
}

const EstimateTable = ({ initialLineItems, onSave, estimateId }: EstimateTableProps) => {
  const [lineItems, setLineItems] = useState<LineItem[]>(initialLineItems);
  const [isSaving, setIsSaving] = useState(false);
  const [cameraDialogOpen, setCameraDialogOpen] = useState(false);
  const [activeLineItem, setActiveLineItem] = useState<LineItem | null>(null);

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    setLineItems(initialLineItems);
  }, [initialLineItems]);

  const handleInputChange = (id: string, field: keyof LineItem, value: string | number) => {
    setLineItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };
          if ((field === 'quantity' || field === 'unitPrice') && typeof value === 'number') {
            const quantity = field === 'quantity' ? value : (updatedItem.quantity || 0);
            const unitPrice = field === 'unitPrice' ? value : (updatedItem.unitPrice || 0);
            updatedItem.value = parseFloat((quantity * unitPrice).toFixed(2));
          }
          return updatedItem;
        }
        return item;
      })
    );
  };

  const handleAddNewItem = () => {
    const newItem: LineItem = {
      id: `new-${Date.now()}`,
      lp: `${lineItems.length + 1}`,
      description: '',
      quantity: 0,
      unit: '',
      unitPrice: 0,
      value: 0,
      basis: '',
      imageUrls: [],
    };
    setLineItems([...lineItems, newItem]);
  };
  
  const handleRemoveItem = (id: string) => {
    // This only removes from local state. The parent save function needs to handle deletion in Firestore.
    // For now, we filter it out, and on next save, it won't be in the batch. A better approach is needed for permanent deletion.
    setLineItems(lineItems.filter(item => item.id !== id));
    toast({ title: "Item Removed", description: "Item removed locally. Click 'Save Changes' to make it permanent."})
  };
  
  const handleSaveClick = async () => {
    setIsSaving(true);
    await onSave(lineItems);
    setIsSaving(false);
  };

  const handleOpenPhotoDialog = (item: LineItem) => {
    if(item.id.startsWith('new-')){
      toast({ variant: 'destructive', title: 'Save Required', description: 'Please save the new item before adding a photo.' });
      return;
    }
    setActiveLineItem(item);
    setCameraDialogOpen(true);
  };

  const handlePhotoCapture = async (dataUrl: string) => {
    if (!activeLineItem || !user) return;
    
    // Optimistically update UI
    const tempUrl = dataUrl; // For immediate display
    setLineItems(prevItems => prevItems.map(item => {
      if (item.id === activeLineItem.id) {
        return {
          ...item,
          imageUrls: [...(item.imageUrls || []), tempUrl],
        };
      }
      return item;
    }));
    setActiveLineItem(null);

    // In a real app with storage, upload the photo first and get the URL
    // For now, we are saving the data URL directly to Firestore.
    // This is NOT recommended for production due to Firestore document size limits.
    try {
      const lineItemRef = doc(firestore, 'users', user.uid, 'estimates', estimateId, 'lineItems', activeLineItem.id);
      
      // Using the non-blocking helper is not ideal here as we want to confirm the update.
      await updateDoc(lineItemRef, {
        imageUrls: arrayUnion(dataUrl)
      });

      toast({ title: "Photo Added", description: "The photo has been saved to the line item."});

    } catch(error: any) {
      toast({ variant: 'destructive', title: 'Error saving photo', description: error.message });
      // Revert optimistic update on failure
      setLineItems(prevItems => prevItems.map(item => {
        if (item.id === activeLineItem.id) {
          return {
            ...item,
            imageUrls: item.imageUrls?.filter(url => url !== tempUrl)
          };
        }
        return item;
      }));
    }
  };
  
  const formatCurrency = (value: number | undefined) => {
      if (typeof value !== 'number') return '$0.00';
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }

  return (
    <div className="relative h-full flex flex-col">
        <ScrollArea className="flex-1">
            <Table>
                <TableHeader className="sticky top-0 bg-card z-10">
                <TableRow>
                    <TableHead className="w-[50px]">Lp</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="w-[100px]">Basis</TableHead>
                    <TableHead className="w-[100px] text-right">Quantity</TableHead>
                    <TableHead className="w-[100px]">Unit</TableHead>
                    <TableHead className="w-[120px] text-right">Unit Price</TableHead>
                    <TableHead className="w-[120px] text-right">Value</TableHead>
                    <TableHead className="w-[100px] text-center">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {lineItems.map((item, index) => (
                    <TableRow key={item.id} className={cn("align-top", index % 2 === 0 ? '' : 'bg-muted/30')}>
                    <TableCell className="pt-6">{item.lp}</TableCell>
                    <TableCell>
                        <Input
                        value={item.description}
                        onChange={(e) => handleInputChange(item.id, 'description', e.target.value)}
                        className="h-8 mb-2"
                        />
                        {item.imageUrls && item.imageUrls.length > 0 && (
                            <div className="flex gap-2 flex-wrap mt-2">
                                {item.imageUrls.map((url, i) => (
                                    <div key={i} className="relative w-24 h-24 rounded-md overflow-hidden border">
                                        <Image src={url} alt={`Image for ${item.description}`} fill className="object-cover" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </TableCell>
                    <TableCell className="pt-6">
                        <Input
                        value={item.basis}
                        onChange={(e) => handleInputChange(item.id, 'basis', e.target.value)}
                        className="h-8"
                        />
                    </TableCell>
                    <TableCell className="pt-6">
                        <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleInputChange(item.id, 'quantity', parseFloat(e.target.value))}
                        className="h-8 text-right"
                        />
                    </TableCell>
                    <TableCell className="pt-6">
                        <Input
                        value={item.unit}
                        onChange={(e) => handleInputChange(item.id, 'unit', e.target.value)}
                        className="h-8"
                        />
                    </TableCell>
                    <TableCell className="pt-6">
                        <Input
                        type="number"
                        value={item.unitPrice}
                        onChange={(e) => handleInputChange(item.id, 'unitPrice', parseFloat(e.target.value))}
                        className="h-8 text-right"
                        />
                    </TableCell>
                    <TableCell className="text-right font-medium pt-6">{formatCurrency(item.value)}</TableCell>
                    <TableCell className="text-center pt-6">
                        <div className="flex items-center justify-center gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleOpenPhotoDialog(item)}>
                                <ImagePlus className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleRemoveItem(item.id)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
        </ScrollArea>
        <div className="flex items-center justify-between p-4 border-t bg-card">
            <Button variant="outline" onClick={handleAddNewItem}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Item
            </Button>
            <Button onClick={handleSaveClick} disabled={isSaving}>
                <Save className="mr-2 h-4 w-4" />
                {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
        </div>
        {activeLineItem && (
            <CameraDialog
                open={cameraDialogOpen}
                onOpenChange={setCameraDialogOpen}
                onPhotoCapture={handlePhotoCapture}
                lineItemDescription={activeLineItem.description || ''}
            />
        )}
    </div>
  );
};

export default EstimateTable;
