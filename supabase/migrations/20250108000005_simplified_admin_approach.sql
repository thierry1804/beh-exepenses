-- Migration pour l'approche simplifiée : tous les utilisateurs connectés sont admin
-- Cette approche évite complètement les problèmes de récursion avec user_profiles

-- 1. Supprimer toutes les politiques RLS existantes
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can create own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can manage all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can manage profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can create own profile if none exists" ON user_profiles;
DROP POLICY IF EXISTS "Users manage their own profile" ON user_profiles;

-- 2. Supprimer les fonctions qui causaient des erreurs
DROP FUNCTION IF EXISTS is_user_admin(uuid);
DROP FUNCTION IF EXISTS update_user_jwt_claims();
DROP FUNCTION IF EXISTS initialize_existing_user_claims();

-- 3. Créer des politiques RLS ultra-simples

-- Politique pour que chaque utilisateur gère son propre profil
CREATE POLICY "Users manage their own profile"
  ON user_profiles
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Politique pour que TOUS les utilisateurs connectés puissent gérer tous les profils
-- APPROCHE SIMPLIFIÉE : Pas de vérification de rôle, tous les utilisateurs connectés sont admin
CREATE POLICY "All authenticated users can manage all profiles"
  ON user_profiles
  FOR ALL
  TO authenticated
  USING (true)  -- Tous les utilisateurs connectés peuvent tout faire
  WITH CHECK (true);  -- Tous les utilisateurs connectés peuvent tout faire

-- 4. Créer des index pour optimiser les performances
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);

-- 5. Vérifier que les politiques ont été créées correctement
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive, 
  roles, 
  cmd, 
  qual, 
  with_check
FROM pg_policies 
WHERE tablename = 'user_profiles'
ORDER BY policyname;

-- 6. Afficher un message de confirmation
DO $$
BEGIN
  RAISE NOTICE '✅ Migration approche simplifiée terminée avec succès !';
  RAISE NOTICE 'Tous les utilisateurs connectés sont maintenant considérés comme admin.';
  RAISE NOTICE 'Plus de problèmes de récursion avec user_profiles !';
  RAISE NOTICE 'Les politiques RLS sont ultra-simples et performantes.';
END $$;
