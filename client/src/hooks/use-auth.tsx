import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, type AuthUser } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const fetchUserProfile = async (userId: string): Promise<{ role: 'patient' | 'doctor', email: string } | null> => {
    try {
      // For now, mock profile data until Supabase is fully set up
      // In production, this will fetch from Supabase profiles table
      const mockProfiles: Record<string, { role: 'patient' | 'doctor', email: string }> = {
        'patient-1': { role: 'patient', email: 'febriliantoyogiek@gmail.com' },
        'patient-2': { role: 'patient', email: 'nabilaalyazhd@gmail.com' },
        'patient-3': { role: 'patient', email: 'dyanatairdinaanthea@gmail.com' },
        'doctor-1': { role: 'doctor', email: 'dr.sihat@hospital.com' },
      };
      
      // Map real email addresses to IDs for proper authentication
      const emailToId: Record<string, string> = {
        'febriliantoyogiek@gmail.com': 'patient-1',
        'nabilaalyazhd@gmail.com': 'patient-2', 
        'dyanatairdinaanthea@gmail.com': 'patient-3',
        'dr.sihat@hospital.com': 'doctor-1'
      };
      
      // If userId looks like an email, map it to ID
      const actualUserId = userId.includes('@') ? (emailToId[userId] || userId) : userId;
      
      return mockProfiles[actualUserId] || { role: 'patient', email: 'user@example.com' };
    } catch (error) {
      console.error('Error in fetchUserProfile:', error);
      return null;
    }
  };

  const refreshUser = async () => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    
    if (authUser) {
      const profile = await fetchUserProfile(authUser.id);
      
      if (profile) {
        setUser({
          id: authUser.id,
          email: profile.email,
          role: profile.role,
        });
      } else {
        // Profile doesn't exist, redirect to onboarding
        setUser(null);
        setLocation('/onboarding');
      }
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    let isMounted = true;
    
    // Get initial session and profile
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user && isMounted) {
          const profile = await fetchUserProfile(session.user.id);
          
          if (profile && isMounted) {
            const newUser = {
              id: session.user.id,
              email: profile.email,
              role: profile.role,
            };
            setUser(newUser);
            
            // Auto-redirect based on role after successful auth
            const currentPath = window.location.pathname;
            if (currentPath === '/' || currentPath === '/login') {
              if (profile.role === 'doctor') {
                // For now, always redirect to doctor dashboard
                // In production, check if doctor record exists in database
                setLocation('/doctor');
              } else {
                setLocation('/patient');
              }
            }
          } else if (isMounted) {
            // No profile found, redirect to onboarding
            setUser(null);
            setLocation('/onboarding');
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user && isMounted) {
          const profile = await fetchUserProfile(session.user.id);
          
          if (profile && isMounted) {
            setUser({
              id: session.user.id,
              email: profile.email,
              role: profile.role,
            });
          } else if (isMounted) {
            setUser(null);
            setLocation('/onboarding');
          }
        } else if (isMounted) {
          setUser(null);
        }
      }
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [setLocation]);

  const signIn = async (email: string, password: string) => {
    try {
      // For development, use mock authentication
      const emailToId: Record<string, string> = {
        'febriliantoyogiek@gmail.com': 'patient-1',
        'nabilaalyazhd@gmail.com': 'patient-2',
        'dyanatairdinaanthea@gmail.com': 'patient-3',
        'dr.sihat@hospital.com': 'doctor-1'
      };
      
      const userId = emailToId[email];
      if (!userId) {
        throw new Error('Email tidak terdaftar');
      }
      
      // Simulate successful auth by setting user data directly
      const profile = await fetchUserProfile(userId);
      if (profile) {
        setUser({
          id: userId,
          email: profile.email,
          role: profile.role,
        });
        
        toast({
          title: "Berhasil masuk",
          description: "Selamat datang kembali!",
        });
      } else {
        throw new Error('Profil pengguna tidak ditemukan');
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Gagal masuk",
        variant: "destructive",
      });
      throw error;
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      toast({
        title: "Berhasil keluar",
        description: "Sampai jumpa lagi!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Gagal keluar",
        variant: "destructive",
      });
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
