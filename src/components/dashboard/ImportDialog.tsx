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
import { createEstimateFromImport } from '@/lib/actions';
import { Loader2, UploadCloud } from 'lucide-react';
import { Estimate } from '@/lib/types';

const formSchema = z.object({
  estimateName: z.string().min(3, { message: 'Estimate name must be at least 3 characters.' }),
  file: z.any().refine((file) => file instanceof File, 'File is required.'),
});

export function ImportDialog({ children, onNewEstimate }: { children: React.ReactNode, onNewEstimate: (estimate: Estimate) => void }) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      estimateName: '',
    },
  });

  const fileRef = form.register('file');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    
    const formData = new FormData();
    formData.append('file', values.file);
    formData.append('estimateName', values.estimateName);

    try {
      const result = await createEstimateFromImport(formData);

      if (result.success && result.estimateId && result.estimate) {
        toast({
          title: 'Import Successful',
          description: 'Your estimate has been processed and created.',
        });
        onNewEstimate(result.estimate as Estimate);
        router.push(`/estimates/${result.estimateId}`);
        setOpen(false);
        form.reset();
      } else {
        throw new Error(result.error || 'An unknown error occurred');
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Import Failed',
        description: error.message,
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
          <DialogTitle>Intelligent Estimate Import</DialogTitle>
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
