'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useUser, useAuth } from '@/firebase';
import { Loader2 } from 'lucide-react';
import { getRedirectResult } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

const GOOGLE_LOGIN_IN_PROGRESS = 'google-login-in-progress';

export default function AuthGate({ children }: { children: React.ReactNode }) {
    const { user, isUserLoading } = useUser();
    const auth = useAuth();
    const { toast } = useToast();
    const router = useRouter();
    const pathname = usePathname();
    const [isMounted, setIsMounted] = useState(false);
    const [isRedirectHandling, setIsRedirectHandling] = useState(true);

    useEffect(() => {
        setIsMounted(true);
        if (sessionStorage.getItem(GOOGLE_LOGIN_IN_PROGRESS)) {
            getRedirectResult(auth)
                .then((result) => {
                    if (result) {
                        toast({
                            title: 'Signed In',
                            description: 'You have successfully signed in.',
                        });
                    }
                })
                .catch((error) => {
                    if (error.code !== 'auth/cancelled-popup-request') {
                        toast({
                            variant: 'destructive',
                            title: 'Login Failed',
                            description: error.message || 'An unexpected error occurred.',
                        });
                    }
                })
                .finally(() => {
                    sessionStorage.removeItem(GOOGLE_LOGIN_IN_PROGRESS);
                    setIsRedirectHandling(false);
                });
        } else {
            setIsRedirectHandling(false);
        }
    }, [auth, toast]);

    useEffect(() => {
        if (!isMounted || isUserLoading || isRedirectHandling) {
            return;
        }

        const isAuthPage = pathname === '/' || pathname === '/register';

        if (!user && !isAuthPage) {
            router.push('/');
        } else if (user && isAuthPage) {
            router.push('/dashboard');
        }
    }, [user, isUserLoading, pathname, router, isMounted, isRedirectHandling]);

    if (!isMounted || isUserLoading || isRedirectHandling) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

    return <>{children}</>;
}
