'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { onAuthStateChanged, User as FirebaseUser, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, GoogleAuthProvider, signInWithRedirect, getRedirectResult, getAdditionalUserInfo } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import type { User } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<any>;
  signup: (email: string, pass: string) => Promise<any>;
  logout: () => Promise<void>;
  loginWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const GOOGLE_LOGIN_IN_PROGRESS = 'google-login-in-progress';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setIsMounted(true);

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      setUser(firebaseUser as User);
      setLoading(false);
      sessionStorage.removeItem(GOOGLE_LOGIN_IN_PROGRESS);
    });

    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          const info = getAdditionalUserInfo(result);
          if (info?.isNewUser) {
            toast({
              title: 'Account Created',
              description: "You've been successfully signed up.",
            });
          }
        }
      })
      .catch((error) => {
        sessionStorage.removeItem(GOOGLE_LOGIN_IN_PROGRESS);
        if (error.code !== 'auth/cancelled-popup-request') {
          toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: error.message || 'An unexpected error occurred.',
          });
        }
      });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    if (sessionStorage.getItem(GOOGLE_LOGIN_IN_PROGRESS)) {
      return;
    }

    if (loading) {
      return;
    }

    const isAuthPage = pathname === '/' || pathname === '/register';
    
    if (!user && !isAuthPage) {
      router.push('/');
    } else if (user && isAuthPage) {
      router.push('/dashboard');
    }

  }, [user, loading, pathname, router, isMounted]);

  const login = (email: string, pass: string) => {
    return signInWithEmailAndPassword(auth, email, pass);
  };

  const signup = (email: string, pass: string) => {
    return createUserWithEmailAndPassword(auth, email, pass);
  };
  
  const loginWithGoogle = async () => {
    sessionStorage.setItem(GOOGLE_LOGIN_IN_PROGRESS, 'true');
    const provider = new GoogleAuthProvider();
    await signInWithRedirect(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
    router.push('/');
  };

  const value = { user, loading, login, signup, logout, loginWithGoogle };

  if (!isMounted || (loading && !sessionStorage.getItem(GOOGLE_LOGIN_IN_PROGRESS))) {
     return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
