-- Migration pour implémenter la solution JWT claims
-- Cette migration élimine complètement la récursion en utilisant les JWT claims

-- 1. Supprimer toutes les politiques RLS existantes
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can create own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can manage all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can manage profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can create own profile if none exists" ON user_profiles;

-- 2. Supprimer la fonction is_user_admin qui causait la récursion
DROP FUNCTION IF EXISTS is_user_admin(uuid);

-- 3. APPROCHE ALTERNATIVE : Utiliser les métadonnées utilisateur directement
-- Au lieu d'utiliser un trigger, nous allons utiliser une approche plus simple
-- Les JWT claims seront gérés côté application

-- Supprimer le trigger et la fonction qui causaient l'erreur
DROP TRIGGER IF EXISTS update_jwt_claims_trigger ON user_profiles;
DROP FUNCTION IF EXISTS update_user_jwt_claims();

-- 5. Créer des politiques RLS simples sans récursion
-- Politique pour que chaque utilisateur gère son propre profil
CREATE POLICY "Users manage their own profile"
  ON user_profiles
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Politique pour que les admins puissent gérer tous les profils
-- Utilise les JWT claims au lieu de faire une requête sur la table
CREATE POLICY "Admins can manage all profiles"
  ON user_profiles
  FOR ALL
  TO authenticated
  USING (
    -- Vérifier le rôle dans les JWT claims (pas de récursion)
    COALESCE(auth.jwt() ->> 'role', 'employee') = 'admin'
  );

-- 6. APPROCHE SIMPLIFIÉE : Politiques RLS basées sur les métadonnées utilisateur
-- Au lieu de gérer les JWT claims automatiquement, nous utilisons une approche plus simple
-- qui évite complètement la récursion

-- Note: Les métadonnées utilisateur seront gérées côté application
-- lors de la création/mise à jour des profils

-- 7. Créer des index pour optimiser les performances
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);

-- 8. Vérifier que les politiques ont été créées correctement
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

-- 9. Afficher un message de confirmation
DO $$
BEGIN
  RAISE NOTICE '✅ Migration JWT claims terminée avec succès !';
  RAISE NOTICE 'Les politiques RLS utilisent maintenant les JWT claims au lieu de requêtes récursives.';
  RAISE NOTICE 'Les métadonnées utilisateur seront gérées côté application.';
END $$;
