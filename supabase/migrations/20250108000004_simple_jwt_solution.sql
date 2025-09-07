-- Migration simplifiée pour la solution JWT claims
-- Cette version évite les erreurs cross-database en utilisant une approche plus simple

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

-- 3. Créer des politiques RLS simples et efficaces

-- Politique pour que chaque utilisateur gère son propre profil
CREATE POLICY "Users manage their own profile"
  ON user_profiles
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Politique pour que les admins puissent gérer tous les profils
-- Utilise les métadonnées utilisateur (gérées côté application)
CREATE POLICY "Admins can manage all profiles"
  ON user_profiles
  FOR ALL
  TO authenticated
  USING (
    -- Vérifier le rôle dans les métadonnées utilisateur
    COALESCE(auth.jwt() ->> 'role', 'employee') = 'admin'
  );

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
  RAISE NOTICE '✅ Migration JWT claims simplifiée terminée avec succès !';
  RAISE NOTICE 'Les politiques RLS utilisent maintenant les métadonnées utilisateur.';
  RAISE NOTICE 'Les métadonnées sont gérées côté application via supabase.auth.updateUser().';
  RAISE NOTICE 'Plus de récursion infinie dans les politiques RLS !';
END $$;
