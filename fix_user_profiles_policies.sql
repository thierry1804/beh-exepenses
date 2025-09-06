-- Script SQL à exécuter dans l'interface Supabase pour corriger les politiques RLS
-- Copiez et collez ce script dans l'éditeur SQL de Supabase

-- Drop all existing policies on user_profiles
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can create own profile if none exists" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can manage all profiles" ON user_profiles;

-- Allow users to read their own profile (this will return empty if no profile exists)
CREATE POLICY "Users can read own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Allow users to create their own profile if they don't have one
CREATE POLICY "Users can create own profile if none exists"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id 
    AND NOT EXISTS (
      SELECT 1 FROM user_profiles up 
      WHERE up.user_id = auth.uid()
    )
  );

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- IMPORTANT: Pour éviter la récursion infinie, nous utilisons une approche simplifiée
-- Les politiques admin seront gérées au niveau de l'application plutôt qu'au niveau RLS

-- Pour l'instant, nous ne créons que les politiques de base pour les utilisateurs
-- Les fonctionnalités admin seront gérées par l'application avec des vérifications
-- de rôle côté client et des politiques plus permissives côté serveur

-- Note: Cette approche est plus simple et évite complètement la récursion
-- La sécurité sera assurée par l'application qui vérifiera les rôles avant
-- d'autoriser certaines actions

-- Vérifier que les politiques ont été créées
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'user_profiles'
ORDER BY policyname;
