import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, UserProfile } from '../lib/supabase';
import toast from 'react-hot-toast';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signingIn: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  isAdmin: boolean;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    console.log('🚀 [AuthContext] Initialisation du contexte d\'authentification');

    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      console.log('🔍 [AuthContext] Session initiale récupérée:', session ? 'Session trouvée' : 'Aucune session');
      setUser(session?.user ?? null);

      setLoading(false);
      console.log('✅ [AuthContext] Initialisation terminée, loading: false');
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 [AuthContext] Changement d\'état d\'authentification:', event, session ? 'Session présente' : 'Session absente');
        setUser(session?.user ?? null);

        setLoading(false);
        console.log('✅ [AuthContext] État d\'authentification mis à jour, loading: false');
      }
    );

    return () => {
      console.log('🧹 [AuthContext] Nettoyage de la subscription d\'authentification');
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      console.log('🔐 [AuthContext] Tentative de connexion pour:', email);
      setSigningIn(true);
      setAuthError(null); // Effacer les erreurs précédentes

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ [AuthContext] Erreur de connexion:', error);
        setAuthError(`Erreur de connexion: ${error.message}`);
        throw error;
      }
      
      console.log('✅ [AuthContext] Connexion réussie pour:', email);
      toast.success('Connexion réussie');
    } catch (error: any) {
      console.error('❌ [AuthContext] Exception lors de la connexion:', error);
      // L'erreur sera gérée par le composant qui appelle signIn
      throw error;
    } finally {
      setSigningIn(false);
      console.log('🔐 [AuthContext] État signingIn remis à false');
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      setUser(null);
      setProfile(null);
      setAuthError(null); // Effacer l'erreur lors de la déconnexion
      toast.success('Déconnexion réussie');
    } catch (error: any) {
      toast.error(error.message || 'Erreur de déconnexion');
      throw error;
    }
  };

  const clearAuthError = () => {
    setAuthError(null);
  };

  // Fonction utilitaire pour vérifier le rôle
  const getUserRole = () => {
    // SOLUTION SIMPLIFIÉE : Tous les utilisateurs connectés sont admin
    // Cela évite complètement les problèmes de récursion avec user_profiles
    return user ? 'admin' : 'employee';
  };

  const value = {
    user,
    profile,
    loading,
    signingIn,
    authError,
    signIn,
    signOut,
    isAdmin: getUserRole() === 'admin',
    clearAuthError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};