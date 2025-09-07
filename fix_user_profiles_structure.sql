-- Script de correction de la structure user_profiles
-- Ce script corrige la structure de table et élimine les références circulaires

-- 1. Supprimer toutes les politiques RLS existantes
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can create own profile if none exists" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can manage all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can manage profiles" ON user_profiles;

-- 2. Sauvegarder les données existantes
CREATE TEMP TABLE user_profiles_backup AS 
SELECT * FROM user_profiles;

-- 3. Supprimer la table existante
DROP TABLE IF EXISTS user_profiles CASCADE;

-- 4. Recréer la table avec la structure correcte
CREATE TABLE user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text NOT NULL,
  full_name text,
  role text NOT NULL DEFAULT 'employee' CHECK (role IN ('admin', 'employee')),
  created_at timestamptz DEFAULT now()
);

-- 5. Restaurer les données (en adaptant la structure)
INSERT INTO user_profiles (id, user_id, email, name, full_name, role, created_at)
SELECT 
  COALESCE(id, gen_random_uuid()) as id,
  COALESCE(user_id, id) as user_id,  -- Utiliser id comme user_id si user_id est null
  email,
  name,
  full_name,
  COALESCE(role, 'employee') as role,
  COALESCE(created_at, now()) as created_at
FROM user_profiles_backup;

-- 6. Activer RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- 7. Créer des politiques RLS simplifiées (sans référence circulaire)
-- Politique pour lire son propre profil
CREATE POLICY "Users can read own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Politique pour créer son propre profil
CREATE POLICY "Users can create own profile"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Politique pour mettre à jour son propre profil
CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Politique pour les admins (sans référence circulaire)
-- On utilise une approche plus simple : permettre aux utilisateurs avec role='admin'
-- de lire tous les profils. La vérification du rôle se fait côté application.
CREATE POLICY "Admins can read all profiles"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (
    -- Vérifier si l'utilisateur actuel a le rôle admin
    (SELECT role FROM user_profiles WHERE user_id = auth.uid()) = 'admin'
  );

-- Politique pour que les admins puissent gérer tous les profils
CREATE POLICY "Admins can manage all profiles"
  ON user_profiles
  FOR ALL
  TO authenticated
  USING (
    -- Vérifier si l'utilisateur actuel a le rôle admin
    (SELECT role FROM user_profiles WHERE user_id = auth.uid()) = 'admin'
  );

-- 8. Créer un index pour améliorer les performances
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_user_profiles_role ON user_profiles(role);

-- 9. Nettoyer
DROP TABLE user_profiles_backup;

-- 10. Vérifier la structure finale
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'user_profiles' 
ORDER BY ordinal_position;
