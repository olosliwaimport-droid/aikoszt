'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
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
import { Trash2, ImagePlus, PlusCircle, Save, X } from 'lucide-react';
import { LineItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import PhotoCaptureDialog from './PhotoCaptureDialog';

interface EstimateTableProps {
  initialLineItems: LineItem[];
  onSave: (lineItems: LineItem[]) => void;
}

const EstimateTable = ({ initialLineItems, onSave }: EstimateTableProps) => {
  const [lineItems, setLineItems] = useState<LineItem[]>(initialLineItems);
  const [isSaving, setIsSaving] = useState(false);
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);
  const [selectedLineItemId, setSelectedLineItemId] = useState<string | null>(null);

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
    setLineItems(lineItems.filter(item => item.id !== id));
  };

  const handleOpenPhotoDialog = (lineItemId: string) => {
    setSelectedLineItemId(lineItemId);
    setPhotoDialogOpen(true);
  };

  const handleSavePhoto = (imageDataUrl: string) => {
    if (!selectedLineItemId) return;

    setLineItems(prevItems =>
      prevItems.map(item => {
        if (item.id === selectedLineItemId) {
          return {
            ...item,
            imageUrls: [...(item.imageUrls || []), imageDataUrl],
          };
        }
        return item;
      })
    );
    setSelectedLineItemId(null);
  };

  const handleRemoveImage = (lineItemId: string, imageUrlToRemove: string) => {
    setLineItems(prevItems =>
      prevItems.map(item => {
        if (item.id === lineItemId) {
          return {
            ...item,
            imageUrls: item.imageUrls?.filter(url => url !== imageUrlToRemove),
          };
        }
        return item;
      })
    );
  };
  
  const handleSaveClick = async () => {
    setIsSaving(true);
    await onSave(lineItems);
    setIsSaving(false);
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
                          className="h-8"
                        />
                        <div className="mt-2 flex gap-2 flex-wrap">
                            {item.imageUrls?.map((url) => (
                                <div key={url} className="relative group">
                                    <Image src={url} alt="Line item image" width={48} height={48} className="rounded-md object-cover" />
                                    <button onClick={() => handleRemoveImage(item.id, url)} className="absolute -top-1 -right-1 bg-destructive/90 text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100">
                                        <X className="h-3 w-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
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
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleOpenPhotoDialog(item.id)}>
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
        <PhotoCaptureDialog
            open={photoDialogOpen}
            onOpenChange={setPhotoDialogOpen}
            onSave={handleSavePhoto}
        />
    </div>
  );
};

export default EstimateTable;
