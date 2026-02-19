'use client';

import React, { useState } from 'react';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import AppSidebar from './AppSidebar';
import { UserNav } from './UserNav';
import { useAuth } from '@/hooks/use-auth';

const AppLayout = ({ children, title }: { children: React.ReactNode; title: string }) => {
  const { user } = useAuth();

  if (!user) {
    // This should be handled by the AuthProvider, but as a fallback
    return null;
  }
  
  return (
    <SidebarProvider>
      <div className="min-h-screen">
        <Sidebar>
          <AppSidebar />
        </Sidebar>
        <SidebarInset className="flex flex-col">
          <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="md:hidden" />
              <h1 className="text-xl font-semibold tracking-tight font-headline">{title}</h1>
            </div>
            <UserNav />
          </header>
          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default AppLayout;
