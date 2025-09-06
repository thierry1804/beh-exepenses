import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10B981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#EF4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            
            <Route 
              path="/*" 
              element={
                <ProtectedRoute>
                  <Layout title="ExpenseTracker">
                    <Routes>
                      <Route path="/dashboard" element={<Dashboard />} />
                      
                      {/* Placeholder routes - will be implemented */}
                      <Route path="/expenses" element={<div className="p-8 text-center text-gray-500">Page des dépenses - En cours de développement</div>} />
                      <Route path="/categories" element={<div className="p-8 text-center text-gray-500">Page des catégories - En cours de développement</div>} />
                      <Route path="/suppliers" element={<div className="p-8 text-center text-gray-500">Page des fournisseurs - En cours de développement</div>} />
                      <Route path="/closures" element={<div className="p-8 text-center text-gray-500">Page des clôtures - En cours de développement</div>} />
                      
                      <Route 
                        path="/users" 
                        element={
                          <ProtectedRoute adminOnly>
                            <div className="p-8 text-center text-gray-500">Page des utilisateurs - En cours de développement</div>
                          </ProtectedRoute>
                        } 
                      />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;