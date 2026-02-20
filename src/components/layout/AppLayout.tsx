'use client';

import { useAuth } from '@/hooks/use-auth';
import AppSidebar from './AppSidebar';
import { useEffect } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar'; // Corrected the import path

interface AppLayoutProps {
  children: React.ReactNode;
  title: string;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children, title }) => {
  const { userProfile } = useAuth();

  // Dynamic Theming Effect
  useEffect(() => {
    const root = document.documentElement;
    if (userProfile?.branding?.primaryColor) {
      root.style.setProperty('--brand-primary', userProfile.branding.primaryColor);
    } else {
      root.style.removeProperty('--brand-primary');
    }
    if (userProfile?.branding?.secondaryColor) {
      root.style.setProperty('--brand-secondary', userProfile.branding.secondaryColor);
    } else {
       root.style.removeProperty('--brand-secondary');
    }
  }, [userProfile]);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen font-inter bg-slate-900/50">
        <AppSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default AppLayout;
