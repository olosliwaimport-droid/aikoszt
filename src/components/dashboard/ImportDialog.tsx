'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UploadCloud } from 'lucide-react';
import { estimateIntelligentImport, EstimateIntelligentImportOutput } from '@/ai/flows/estimate-intelligent-import';
import { useFirestore, useUser, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp, writeBatch, doc } from 'firebase/firestore';

const formSchema = z.object({
  estimateName: z.string().min(3, { message: 'Estimate name must be at least 3 characters.' }),
  file: z.any().refine((file) => file instanceof File, 'File is required.'),
});

export function ImportDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      estimateName: '',
    },
  });

  const fileRef = form.register('file');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to create an estimate.',
      });
      return;
    }
    
    setIsLoading(true);

    try {
      const file = values.file;
      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      const dataUri = `data:${file.type};base64,${base64}`;

      const lineItemsFromAi: EstimateIntelligentImportOutput = await estimateIntelligentImport({
        documentDataUri: dataUri,
        documentContentType: file.type,
      });

      const totalValue = lineItemsFromAi.reduce((acc, item) => acc + (item.value || 0), 0);

      const newEstimateData = {
        name: values.estimateName,
        status: 'Draft' as const,
        totalValue,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        userId: user.uid,
      };

      const estimatesCollection = collection(firestore, 'users', user.uid, 'estimates');
      const newEstimateRef = await addDoc(estimatesCollection, newEstimateData);
      
      await updateDoc(newEstimateRef, { id: newEstimateRef.id });

      const batch = writeBatch(firestore);
      const lineItemsCollection = collection(newEstimateRef, 'lineItems');
      lineItemsFromAi.forEach((item, index) => {
          const lineItemId = `${Date.now()}-${index}`;
          const lineItemRef = doc(lineItemsCollection, lineItemId);
          batch.set(lineItemRef, { 
              ...item, 
              id: lineItemId,
              estimateId: newEstimateRef.id,
              userId: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
          });
      });
      await batch.commit();

      toast({
        title: 'Import Successful',
        description: 'Your estimate has been processed and created.',
      });
      
      router.push(`/estimates/${newEstimateRef.id}`);
      setOpen(false);
      form.reset();

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Import Failed',
        description: error.message || 'An unknown error occurred during import.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Import Estimate from PDF</DialogTitle>
          <DialogDescription>
            Upload a PDF, Excel, or ATH file. Our AI will extract the line items for you.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="estimateName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Estimate Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 'Johnson Residence Remodel'" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="file"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estimate File</FormLabel>
                  <FormControl>
                    <Input type="file" {...fileRef} accept=".pdf,.xlsx,.xls,.ath" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <UploadCloud className="mr-2 h-4 w-4" />
                    Import and Create
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
