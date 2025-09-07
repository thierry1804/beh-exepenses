import React from 'react';
import { AlertTriangle, RefreshCw, LogIn } from 'lucide-react';

interface AuthErrorProps {
  error: string;
  onRetry?: () => void;
  onLogin?: () => void;
  showLoginButton?: boolean;
}

const AuthError: React.FC<AuthErrorProps> = ({
  error,
  onRetry,
  onLogin,
  showLoginButton = true,
}) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white border border-red-200 rounded-lg shadow-lg p-6">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <AlertTriangle className="h-6 w-6 text-red-500" />
          </div>
          <div className="ml-3 flex-1">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Erreur d'authentification
            </h3>
            <div className="text-sm text-gray-600 mb-4">
              <p>{error}</p>
            </div>
            
            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Réessayer
                </button>
              )}
              
              {showLoginButton && onLogin && (
                <button
                  onClick={onLogin}
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  Se reconnecter
                </button>
              )}
            </div>
          </div>
        </div>
        
        {/* Informations supplémentaires */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-2">
            Solutions possibles :
          </h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Vérifiez votre connexion internet</li>
            <li>• Vérifiez que les services Supabase sont opérationnels</li>
            <li>• Contactez l'administrateur si le problème persiste</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AuthError;
