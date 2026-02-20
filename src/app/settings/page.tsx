'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useUser, useFirestore, useStorage, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import AppLayout from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { UserProfile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';

const profileSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
});

export default function SettingsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();

  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  // The document ID for a user's profile is their UID, in the 'users' collection
  const profileRef = useMemoFirebase(() => {
    if (!user) return null;
    // According to firestore.rules, the profile is the user document itself
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(profileRef);

  const { control, handleSubmit, reset } = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      companyName: '',
    },
  });

  useEffect(() => {
    if (userProfile) {
      reset({ companyName: userProfile.companyName || '' });
    }
  }, [userProfile, reset]);

  const handleProfileSave = async (data: z.infer<typeof profileSchema>) => {
    if (!user || !profileRef) return;
    setIsSaving(true);
    try {
      await setDoc(profileRef, {
        ...data,
        id: user.uid,
        email: user.email,
        updatedAt: serverTimestamp(),
        createdAt: userProfile?.createdAt || serverTimestamp(), // Preserve original creation date
      }, { merge: true });
      toast({ title: 'Success', description: 'Profile updated successfully.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setLogoFile(event.target.files[0]);
    }
  };

  const handleLogoUpload = async () => {
    if (!logoFile || !user || !profileRef) return;
    setIsUploading(true);

    const logoStorageRef = ref(storage, `users/${user.uid}/company_logo/${logoFile.name}`);

    try {
      const snapshot = await uploadBytes(logoStorageRef, logoFile);
      const downloadURL = await getDownloadURL(snapshot.ref);

      await setDoc(profileRef, { companyLogoUrl: downloadURL }, { merge: true });

      toast({ title: 'Success', description: 'Company logo uploaded.' });
      setLogoFile(null);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
    } finally {
      setIsUploading(false);
    }
  };
  
  const isLoading = isProfileLoading && !userProfile;

  return (
    <AppLayout title="Settings">
      <div className="max-w-3xl mx-auto space-y-8">
        {isLoading ? (
          <>
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Company Profile</CardTitle>
                <CardDescription>Manage your company information.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(handleProfileSave)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={user?.email || ''} disabled />
                  </div>
                  <div className="space-y-2">
                    <Controller
                      name="companyName"
                      control={control}
                      render={({ field, fieldState }) => (
                        <>
                          <Label htmlFor="companyName">Company Name</Label>
                          <Input id="companyName" {...field} />
                          {fieldState.error && <p className="text-sm text-destructive">{fieldState.error.message}</p>}
                        </>
                      )}
                    />
                  </div>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Company Branding</CardTitle>
                <CardDescription>Upload your company logo to personalize your estimates.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Current Logo</Label>
                  <div className="p-4 border rounded-md bg-muted/30 flex items-center justify-center min-h-[130px]">
                    {userProfile?.companyLogoUrl ? (
                      <Image
                        src={userProfile.companyLogoUrl}
                        alt="Company Logo"
                        width={200}
                        height={100}
                        className="object-contain"
                      />
                    ) : (
                      <span className="text-muted-foreground">No logo uploaded</span>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="logo-upload">Upload New Logo</Label>
                  <Input id="logo-upload" type="file" onChange={handleLogoChange} accept="image/png, image/jpeg, image/gif" />
                </div>
                <Button onClick={handleLogoUpload} disabled={isUploading || !logoFile}>
                  {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Upload Logo
                </Button>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppLayout>
  );
}
