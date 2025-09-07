import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { checkDatabaseSetup } from '../utils/checkDatabase';
import AuthError from './Auth/AuthError';

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, adminOnly = false }) => {
  const { user, profile, loading, authError, clearAuthError } = useAuth();
  const [dbCheckLoading, setDbCheckLoading] = useState(false);
  const [dbCheckError, setDbCheckError] = useState<string | null>(null);

  console.log('🛡️ [ProtectedRoute] État actuel:', {
    user: user ? 'Connecté' : 'Non connecté',
    profile: profile ? 'Profil chargé' : 'Pas de profil',
    loading,
    adminOnly
  });

  useEffect(() => {
    const performDatabaseCheck = async () => {
      console.log('🔍 [ProtectedRoute] Vérification des conditions pour la vérification DB:', { user: !!user, profile: !!profile, loading });

      if (user && !profile && !loading) {
        console.log('🗄️ [ProtectedRoute] Début de la vérification de la base de données');
        setDbCheckLoading(true);
        setDbCheckError(null);
        
        try {
          const result = await checkDatabaseSetup();
          console.log('🗄️ [ProtectedRoute] Résultat de la vérification DB:', result);

          if (!result.success) {
            console.error('❌ [ProtectedRoute] Erreur de configuration DB:', result.error);
            setDbCheckError(result.error || 'Erreur de configuration de la base de données');
          } else {
            console.log('✅ [ProtectedRoute] Vérification DB réussie');
          }
        } catch (error: any) {
          console.error('❌ [ProtectedRoute] Exception lors de la vérification DB:', error);
          setDbCheckError(error.message || 'Erreur inattendue');
        } finally {
          setDbCheckLoading(false);
          console.log('🗄️ [ProtectedRoute] Vérification DB terminée');
        }
      }
    };

    performDatabaseCheck();
  }, [user, profile, loading]);

  if (loading || dbCheckLoading) {
    console.log('⏳ [ProtectedRoute] Affichage de l\'écran de chargement:', { loading, dbCheckLoading });
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">
            {dbCheckLoading ? 'Configuration de la base de données...' : 'Chargement...'}
          </p>
        </div>
      </div>
    );
  }

  if (dbCheckError) {
    console.log('❌ [ProtectedRoute] Affichage de l\'erreur de configuration DB:', dbCheckError);
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Erreur de configuration
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{dbCheckError}</p>
              </div>
              <div className="mt-4">
                <button
                  onClick={() => window.location.reload()}
                  className="bg-red-100 px-3 py-2 rounded-md text-sm font-medium text-red-800 hover:bg-red-200"
                >
                  Réessayer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Afficher l'erreur d'authentification si elle existe
  if (authError) {
    console.log('❌ [ProtectedRoute] Affichage de l\'erreur d\'authentification:', authError);
    return (
      <AuthError
        error={authError}
        onRetry={clearAuthError}
        onLogin={() => window.location.href = '/login'}
        showLoginButton={true}
      />
    );
  }

  if (!user) {
    console.log('🚫 [ProtectedRoute] Redirection vers /login - utilisateur non authentifié:', { user: !!user });
    return <Navigate to="/login" replace />;
  }

  if (adminOnly) {
    console.log('🚫 [ProtectedRoute] Redirection vers /dashboard - accès admin requis:', { role: 'admin', adminOnly });
    return <Navigate to="/dashboard" replace />;
  }

  console.log('✅ [ProtectedRoute] Accès autorisé, rendu des enfants');
  return <>{children}</>;
};

export default ProtectedRoute;