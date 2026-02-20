'use client';

import { useState, useRef, ReactNode } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { UploadCloud, File, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { firestore } from '@/firebase'; // Corrected path
import type { Estimate, EstimateItem } from '@/lib/types';

interface ImportDialogProps {
  children: ReactNode;
  onNewEstimate: (estimate: Estimate) => void;
}

export function ImportDialog({ children, onNewEstimate }: ImportDialogProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleProcessEstimate = async () => {
    if (!file || !user) return;

    setIsProcessing(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/process-estimate', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Nie udało się przetworzyć pliku.');
      }

      const result = await response.json();
      const items: EstimateItem[] = result.data;

      // Save the new estimate to Firestore
      const newEstimateDoc = await addDoc(collection(firestore, 'users', user.uid, 'estimates'), {
        fileName: file.name,
        createdAt: serverTimestamp(),
        items: items,
      });
      
      onNewEstimate({ id: newEstimateDoc.id, fileName: file.name, items, createdAt: new Date() });
      
      // Reset and close
      setFile(null);
      setIsOpen(false);

    } catch (err: any) {
      setError(err.message || 'Wystąpił nieoczekiwany błąd.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Importuj kosztorys</DialogTitle>
                <DialogDescription>
                    Wybierz plik PDF z kosztorysem, aby automatycznie wyodrębnić z niego dane.
                </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col items-center justify-center space-y-4 p-4">
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden"
                    accept=".pdf"
                />
                {file ? (
                    <div className="flex items-center space-x-2 text-sm">
                        <File className="h-5 w-5" />
                        <span>{file.name}</span>
                    </div>
                ) : (
                    <Button variant="outline" onClick={handleUploadClick}>
                        <UploadCloud className="mr-2" />
                        Wybierz plik
                    </Button>
                )}
            </div>
            {error && (
                <p className="text-sm text-red-500 text-center">{error}</p>
            )}
            <DialogFooter>
                <Button variant="secondary" onClick={() => setIsOpen(false)} disabled={isProcessing}>Anuluj</Button>
                <Button onClick={handleProcessEstimate} disabled={!file || isProcessing}>
                    {isProcessing ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Przetwarzanie...</>
                    ) : (
                        'Rozpocznij import'
                    )}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
  );
}
