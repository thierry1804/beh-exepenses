import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, UserProfile } from '../lib/supabase';
import toast from 'react-hot-toast';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signingIn: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  isAdmin: boolean;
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

  const fetchProfile = async (userId: string) => {
    try {
      console.log('🔍 [AuthContext] Récupération du profil pour userId:', userId);

      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      console.log('🔍 [AuthContext] Réponse de la requête profil:', { data, error });

      if (error) {
        console.error('❌ [AuthContext] Erreur lors de la récupération du profil:', error);
        console.error('❌ [AuthContext] Détails de l\'erreur:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });

        // Si le profil n'existe pas (erreur PGRST116), essayons de le créer
        if (error.code === 'PGRST116') {
          console.log('🔄 [AuthContext] Profil inexistant, tentative de création...');
          return await createUserProfile(userId);
        }

        // Si c'est une erreur de permissions RLS, essayons aussi de créer le profil
        if (error.code === '42501' || error.message?.includes('permission denied')) {
          console.log('🔄 [AuthContext] Erreur de permissions, tentative de création du profil...');
          return await createUserProfile(userId);
        }

        return null;
      }

      console.log('✅ [AuthContext] Profil récupéré avec succès:', data);
      return data;
    } catch (error) {
      console.error('❌ [AuthContext] Exception lors de la récupération du profil:', error);
      // En cas d'exception, essayons de créer le profil
      console.log('🔄 [AuthContext] Exception capturée, tentative de création du profil...');
      return await createUserProfile(userId);
    }
  };

  const createUserProfile = async (userId: string) => {
    try {
      console.log('🆕 [AuthContext] Création du profil pour userId:', userId);

      // Vérifier s'il y a déjà des profils (pour déterminer le rôle)
      console.log('🔍 [AuthContext] Vérification des profils existants...');
      const { data: existingProfiles, error: checkError } = await supabase
        .from('user_profiles')
        .select('id')
        .limit(1);

      if (checkError) {
        console.error('❌ [AuthContext] Erreur lors de la vérification des profils existants:', checkError);
        // Continue quand même avec la création
      }

      const isFirstUser = !existingProfiles || existingProfiles.length === 0;
      const role = isFirstUser ? 'admin' : 'employee';

      console.log('👤 [AuthContext] Création du profil avec le rôle:', role, '(premier utilisateur:', isFirstUser, ')');

      // Récupérer les infos de l'utilisateur
      const { data: { user } } = await supabase.auth.getUser();
      console.log('👤 [AuthContext] Informations utilisateur récupérées:', {
        email: user?.email,
        metadata: user?.user_metadata
      });

      const profileData = {
        user_id: userId,
        role,
        full_name: user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Utilisateur'
      };

      console.log('📝 [AuthContext] Données du profil à insérer:', profileData);

      const { data, error } = await supabase
        .from('user_profiles')
        .insert([profileData])
        .select()
        .single();

      if (error) {
        console.error('❌ [AuthContext] Erreur lors de la création du profil:', error);
        console.error('❌ [AuthContext] Détails de l\'erreur de création:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        return null;
      }

      console.log('✅ [AuthContext] Profil créé avec succès:', data);
      return data;
    } catch (error) {
      console.error('❌ [AuthContext] Exception lors de la création du profil:', error);
      return null;
    }
  };

  useEffect(() => {
    console.log('🚀 [AuthContext] Initialisation du contexte d\'authentification');

    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      console.log('🔍 [AuthContext] Session initiale récupérée:', session ? 'Session trouvée' : 'Aucune session');
      setUser(session?.user ?? null);
      
      if (session?.user) {
        console.log('👤 [AuthContext] Utilisateur trouvé dans la session:', session.user.id);
        const userProfile = await fetchProfile(session.user.id);
        setProfile(userProfile);
      } else {
        console.log('👤 [AuthContext] Aucun utilisateur dans la session');
        setProfile(null);
      }
      
      setLoading(false);
      console.log('✅ [AuthContext] Initialisation terminée, loading: false');
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 [AuthContext] Changement d\'état d\'authentification:', event, session ? 'Session présente' : 'Session absente');
        setUser(session?.user ?? null);
        
        if (session?.user) {
          console.log('👤 [AuthContext] Utilisateur connecté:', session.user.id);
          const userProfile = await fetchProfile(session.user.id);
          setProfile(userProfile);
        } else {
          console.log('👤 [AuthContext] Utilisateur déconnecté');
          setProfile(null);
        }
        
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

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ [AuthContext] Erreur de connexion:', error);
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
      toast.success('Déconnexion réussie');
    } catch (error: any) {
      toast.error(error.message || 'Erreur de déconnexion');
      throw error;
    }
  };

  const value = {
    user,
    profile,
    loading,
    signingIn,
    signIn,
    signOut,
    isAdmin: profile?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};