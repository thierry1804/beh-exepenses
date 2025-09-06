import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoginForm from '../components/Auth/LoginForm';

const Login: React.FC = () => {
  const { user, profile, loading } = useAuth();

  // Si l'utilisateur est connecté et a un profil, rediriger vers le dashboard
  if (!loading && user && profile) {
    console.log('🔄 [Login] Utilisateur déjà connecté, redirection vers /dashboard');
    return <Navigate to="/dashboard" replace />;
  }

  return <LoginForm />;
};

export default Login;