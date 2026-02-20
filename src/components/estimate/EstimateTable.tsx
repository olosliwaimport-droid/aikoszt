'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, ImagePlus, PlusCircle, Save, Camera, Upload } from 'lucide-react';
import { LineItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { CameraDialog } from './CameraDialog';
import { useFirestore, useUser, useStorage } from '@/firebase';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';

interface EstimateTableProps {
  initialLineItems: LineItem[];
  onSave: (lineItems: LineItem[], deletedLineItemIds: Set<string>) => void;
  estimateId: string;
}

const EstimateTable = ({ initialLineItems, onSave, estimateId }: EstimateTableProps) => {
  const [lineItems, setLineItems] = useState<LineItem[]>(initialLineItems);
  const [deletedLineItemIds, setDeletedLineItemIds] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [cameraDialogOpen, setCameraDialogOpen] = useState(false);
  const [activeLineItem, setActiveLineItem] = useState<LineItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const firestore = useFirestore();
  const storage = useStorage();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    setLineItems(initialLineItems);
  }, [initialLineItems]);

  const handleInputChange = (id: string, field: keyof Omit<LineItem, 'id' | 'imageUrls' | 'estimateId' | 'userId'>, value: string | number) => {
    setLineItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };
          if ((field === 'quantity' || field === 'unitPrice')) {
            const quantity = field === 'quantity' ? Number(value) : (updatedItem.quantity || 0);
            const unitPrice = field === 'unitPrice' ? Number(value) : (updatedItem.unitPrice || 0);
            updatedItem.value = parseFloat((quantity * unitPrice).toFixed(2));
          }
          return updatedItem;
        }
        return item;
      })
    );
  };

  const handleAddNewItem = () => {
    if (!user) return;
    const newItem: LineItem = {
      id: `new-${Date.now()}`,
      estimateId: estimateId,
      userId: user.uid,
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
    setDeletedLineItemIds(prev => new Set(prev).add(id));
  };
  
  const handleSaveClick = async () => {
    setIsSaving(true);
    await onSave(lineItems, deletedLineItemIds);
    setDeletedLineItemIds(new Set());
    setIsSaving(false);
  };

  const handlePhotoAction = (item: LineItem) => {
    if(item.id.startsWith('new-')){
      toast({ variant: 'destructive', title: 'Save Required', description: 'Please save the new item before adding a photo.' });
      return;
    }
    setActiveLineItem(item);
  };

  const handlePhotoCapture = async (dataUrl: string) => {
    if (!activeLineItem) return;
    await uploadPhoto(activeLineItem, dataUrl);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && activeLineItem) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const dataUrl = e.target?.result as string;
        if (dataUrl) {
          await uploadPhoto(activeLineItem, dataUrl);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadPhoto = async (currentItem: LineItem, dataUrl: string) => {
    if (!user) return;
    setActiveLineItem(null);

    // Optimistically update UI
    setLineItems(prevItems => prevItems.map(item => {
      if (item.id === currentItem.id) {
        return { ...item, imageUrls: [...(item.imageUrls || []), dataUrl] };
      }
      return item;
    }));

    try {
      const photoId = `photo-${Date.now()}.jpg`;
      const storageRef = ref(storage, `users/${user.uid}/estimates/${estimateId}/${currentItem.id}/${photoId}`);
      
      const snapshot = await uploadString(storageRef, dataUrl, 'data_url');
      const downloadURL = await getDownloadURL(snapshot.ref);

      const lineItemRef = doc(firestore, 'users', user.uid, 'estimates', estimateId, 'lineItems', currentItem.id);
      await updateDoc(lineItemRef, { imageUrls: arrayUnion(downloadURL) });
      
      // Replace optimistic dataUrl with real downloadURL
      setLineItems(prevItems => prevItems.map(item => {
        if (item.id === currentItem.id) {
          return { ...item, imageUrls: item.imageUrls?.map(url => url === dataUrl ? downloadURL : url) };
        }
        return item;
      }));

      toast({ title: "Photo Added", description: "The photo has been saved." });

    } catch(error: any) {
      toast({ variant: 'destructive', title: 'Error saving photo', description: error.message });
      // Revert optimistic update on failure
      setLineItems(prevItems => prevItems.map(item => {
        if (item.id === currentItem.id) {
          return { ...item, imageUrls: item.imageUrls?.filter(url => url !== dataUrl) };
        }
        return item;
      }));
    } finally {
        // Reset file input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }
  };
  
  const formatCurrency = (value: number | undefined) => {
      if (typeof value !== 'number') return '$0.00';
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }

  return (
    <div className="relative h-full flex flex-col">
      <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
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
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handlePhotoAction(item)}>
                                  <ImagePlus className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem onSelect={() => setCameraDialogOpen(true)}>
                                <Camera className="mr-2 h-4 w-4"/>
                                Take Photo
                              </DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => fileInputRef.current?.click()}>
                                <Upload className="mr-2 h-4 w-4"/>
                                Upload Photo
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
