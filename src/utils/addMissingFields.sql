-- Script pour ajouter les champs manquants à la table user_profiles existante

-- 1. Ajouter les colonnes manquantes à user_profiles (si elles n'existent pas déjà)
DO $$ 
BEGIN
    -- Ajouter la colonne user_id si elle n'existe pas
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_profiles' AND column_name = 'user_id') THEN
        ALTER TABLE user_profiles ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
    
    -- Ajouter la colonne role si elle n'existe pas
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_profiles' AND column_name = 'role') THEN
        ALTER TABLE user_profiles ADD COLUMN role text CHECK (role IN ('admin', 'employee'));
    END IF;
    
    -- Ajouter la colonne full_name si elle n'existe pas
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_profiles' AND column_name = 'full_name') THEN
        ALTER TABLE user_profiles ADD COLUMN full_name text;
    END IF;
    
    -- Ajouter la colonne created_at si elle n'existe pas
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_profiles' AND column_name = 'created_at') THEN
        ALTER TABLE user_profiles ADD COLUMN created_at timestamptz DEFAULT now();
    END IF;
END $$;

-- 2. Créer les autres tables si elles n'existent pas
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(100) NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(200) NOT NULL,
  contact varchar(200),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  amount decimal(10,2) NOT NULL CHECK (amount > 0),
  category_id uuid REFERENCES categories(id),
  supplier_id uuid REFERENCES suppliers(id),
  date date NOT NULL DEFAULT CURRENT_DATE,
  description text,
  locked boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS closures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL UNIQUE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  closed_at timestamptz DEFAULT now()
);

-- 3. Supprimer les anciennes politiques si elles existent
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can manage profiles" ON user_profiles;
DROP POLICY IF EXISTS "Everyone can read categories" ON categories;
DROP POLICY IF EXISTS "Admins can manage categories" ON categories;
DROP POLICY IF EXISTS "Everyone can read suppliers" ON suppliers;
DROP POLICY IF EXISTS "Admins can manage suppliers" ON suppliers;
DROP POLICY IF EXISTS "Users can read all expenses" ON expenses;
DROP POLICY IF EXISTS "Users can create expenses" ON expenses;
DROP POLICY IF EXISTS "Admins can manage all expenses" ON expenses;
DROP POLICY IF EXISTS "Users can update unlocked own expenses" ON expenses;
DROP POLICY IF EXISTS "Users can delete unlocked own expenses" ON expenses;
DROP POLICY IF EXISTS "Everyone can read closures" ON closures;
DROP POLICY IF EXISTS "Admins can manage closures" ON closures;

-- 4. Activer RLS sur toutes les tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE closures ENABLE ROW LEVEL SECURITY;

-- 5. Créer les politiques de sécurité

-- User profiles policies
CREATE POLICY "Users can read own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can read all profiles"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.user_id = auth.uid() AND up.role = 'admin'
    )
  );

CREATE POLICY "Admins can manage profiles"
  ON user_profiles
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.user_id = auth.uid() AND up.role = 'admin'
    )
  );

-- Categories policies
CREATE POLICY "Everyone can read categories"
  ON categories
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage categories"
  ON categories
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.user_id = auth.uid() AND up.role = 'admin'
    )
  );

-- Suppliers policies
CREATE POLICY "Everyone can read suppliers"
  ON suppliers
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage suppliers"
  ON suppliers
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.user_id = auth.uid() AND up.role = 'admin'
    )
  );

-- Expenses policies
CREATE POLICY "Users can read all expenses"
  ON expenses
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create expenses"
  ON expenses
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all expenses"
  ON expenses
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.user_id = auth.uid() AND up.role = 'admin'
    )
  );

CREATE POLICY "Users can update unlocked own expenses"
  ON expenses
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id 
    AND NOT locked 
    AND NOT EXISTS (
      SELECT 1 FROM closures c WHERE c.date = expenses.date
    )
  );

CREATE POLICY "Users can delete unlocked own expenses"
  ON expenses
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id 
    AND NOT locked 
    AND NOT EXISTS (
      SELECT 1 FROM closures c WHERE c.date = expenses.date
    )
  );

-- Closures policies
CREATE POLICY "Everyone can read closures"
  ON closures
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage closures"
  ON closures
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.user_id = auth.uid() AND up.role = 'admin'
    )
  );

-- 6. Insérer les données par défaut
INSERT INTO categories (name) VALUES 
  ('Transport'),
  ('Repas'),
  ('Matériel'),
  ('Communication'),
  ('Frais bancaires'),
  ('Publicité')
ON CONFLICT (name) DO NOTHING;

INSERT INTO suppliers (name, contact) VALUES 
  ('Carburant Total', 'Station service'),
  ('Restaurant local', 'Repas équipe'),
  ('Fournisseur matériel', 'Equipment divers')
ON CONFLICT DO NOTHING;

-- 7. Créer la fonction et le trigger pour le verrouillage automatique
CREATE OR REPLACE FUNCTION lock_expenses_on_closure()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE expenses 
  SET locked = true 
  WHERE date = NEW.date;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_lock_expenses_on_closure ON closures;
CREATE TRIGGER trigger_lock_expenses_on_closure
  AFTER INSERT ON closures
  FOR EACH ROW
  EXECUTE FUNCTION lock_expenses_on_closure();
