'use client';

import AppLayout from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

export default function SettingsPage() {
    const companyLogoPlaceholder = PlaceHolderImages.find(p => p.id === 'company-logo-placeholder');
  return (
    <AppLayout title="Settings">
      <div className="max-w-3xl mx-auto space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Manage your personal information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" defaultValue="John Doe" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" defaultValue="john.doe@example.com" disabled />
            </div>
            <Button>Save Changes</Button>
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
              <div className="p-4 border rounded-md bg-muted/30 flex items-center justify-center">
                {companyLogoPlaceholder ? (
                    <Image 
                        src={companyLogoPlaceholder.imageUrl} 
                        alt="Company Logo"
                        width={200}
                        height={100}
                        data-ai-hint={companyLogoPlaceholder.imageHint}
                        className="object-contain"
                    />
                ) : (
                    <span className="text-muted-foreground">No logo uploaded</span>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="logo-upload">Upload New Logo</Label>
              <Input id="logo-upload" type="file" />
            </div>
            <Button>Upload Logo</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
