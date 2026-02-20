'use client';

import { useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Palette } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { firestore } from '@/firebase'; // Corrected path

const SettingsPage = () => {
  const { user, userProfile, loading } = useAuth();
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBrandingAnalysis = async () => {
    if (!websiteUrl || !user) return;
    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze-branding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: websiteUrl }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze website.');
      }

      const branding = await response.json();

      // Save branding to user profile
      const userRef = doc(firestore, 'users', user.uid);
      await updateDoc(userRef, { branding });
      
      // This will trigger a re-render in useAuth and update the UI dynamically
      alert('Branding updated successfully!');

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return <AppLayout title="Settings"><p>Loading...</p></AppLayout>;
  }

  return (
    <AppLayout title="Settings">
      <div className="w-full max-w-4xl mx-auto py-8 px-4">
        <h1 className="font-playfair text-4xl font-bold mb-8">Brand & Appearance</h1>
        
        <Card className="bg-white/10 backdrop-blur-xl border border-white/20 shadow-lg">
          <CardHeader>
            <CardTitle>Auto-Branding AI</CardTitle>
            <CardDescription>Enter your company’s website URL to automatically configure your branding.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="website-url">Company Website URL</Label>
                <div className="flex gap-2">
                  <Input 
                    id="website-url" 
                    placeholder="https://www.yourcompany.com"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    disabled={userProfile?.plan === 'starter'}
                  />
                  <Button onClick={handleBrandingAnalysis} disabled={isProcessing || !websiteUrl || userProfile?.plan === 'starter'}>
                    {isProcessing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Palette className="h-5 w-5" />}
                    <span className="ml-2">Analyze</span>
                  </Button>
                </div>
                 {userProfile?.plan === 'starter' && (
                    <p className="text-sm text-muted-foreground">Auto-Branding is available on Pro plans and above.</p>
                )}
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
            </div>

            <div className="mt-8">
              <h3 className="font-semibold mb-4">Current Branding</h3>
              <div className="flex items-center gap-8 p-4 rounded-lg bg-background/50">
                  {userProfile?.branding?.logoUrl ? (
                      <img src={userProfile.branding.logoUrl} alt="Company Logo" className="h-12 bg-white p-2 rounded-md"/>
                  ) : (
                      <div className="h-12 w-32 flex items-center justify-center bg-muted rounded-md text-muted-foreground text-sm">No Logo</div>
                  )}
                  <div className="flex gap-4">
                      <div className="flex items-center gap-2">
                          <div style={{ backgroundColor: userProfile?.branding?.primaryColor || '#cccccc' }} className="w-8 h-8 rounded-full border-2 border-white/50"></div>
                          <span className="text-sm">Primary</span>
                      </div>
                       <div className="flex items-center gap-2">
                          <div style={{ backgroundColor: userProfile?.branding?.secondaryColor || '#cccccc' }} className="w-8 h-8 rounded-full border-2 border-white/50"></div>
                          <span className="text-sm">Secondary</span>
                      </div>
                  </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
