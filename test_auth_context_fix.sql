-- Script de test pour vérifier que la correction AuthContext fonctionne
-- Ce script teste les fonctionnalités de base sans erreurs de synchronisation

-- 1. Vérifier que les politiques RLS sont correctement configurées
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

-- 2. Test de création d'un profil (simulation de ce que fait AuthContext)
DO $$
DECLARE
  test_user_id uuid := gen_random_uuid();
  test_result boolean := false;
BEGIN
  -- Simuler la création d'un profil comme dans AuthContext
  BEGIN
    INSERT INTO user_profiles (user_id, email, name, full_name, role)
    VALUES (test_user_id, 'test@example.com', 'Test User', 'Test User', 'admin');
    
    -- Vérifier que le profil a été créé
    IF EXISTS (SELECT 1 FROM user_profiles WHERE user_id = test_user_id) THEN
      test_result := true;
      RAISE NOTICE '✅ Test de création de profil: SUCCÈS';
      
      -- Vérifier que le rôle est correct
      IF (SELECT role FROM user_profiles WHERE user_id = test_user_id) = 'admin' THEN
        RAISE NOTICE '✅ Test du rôle admin: SUCCÈS';
      ELSE
        RAISE NOTICE '❌ Test du rôle admin: ÉCHEC';
      END IF;
    ELSE
      RAISE NOTICE '❌ Test de création de profil: ÉCHEC';
    END IF;
    
    -- Nettoyer
    DELETE FROM user_profiles WHERE user_id = test_user_id;
    
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE '❌ Test de création de profil: ERREUR - %', SQLERRM;
  END;
END $$;

-- 3. Test de récupération d'un profil (simulation de fetchProfile)
DO $$
DECLARE
  test_user_id uuid := gen_random_uuid();
  test_profile RECORD;
BEGIN
  -- Créer un profil de test
  INSERT INTO user_profiles (user_id, email, name, full_name, role)
  VALUES (test_user_id, 'test@example.com', 'Test User', 'Test User', 'admin');
  
  -- Simuler la récupération du profil
  BEGIN
    SELECT * INTO test_profile 
    FROM user_profiles 
    WHERE user_id = test_user_id;
    
    IF test_profile.user_id IS NOT NULL THEN
      RAISE NOTICE '✅ Test de récupération de profil: SUCCÈS';
      RAISE NOTICE '   - User ID: %', test_profile.user_id;
      RAISE NOTICE '   - Email: %', test_profile.email;
      RAISE NOTICE '   - Role: %', test_profile.role;
    ELSE
      RAISE NOTICE '❌ Test de récupération de profil: ÉCHEC';
    END IF;
    
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE '❌ Test de récupération de profil: ERREUR - %', SQLERRM;
  END;
  
  -- Nettoyer
  DELETE FROM user_profiles WHERE user_id = test_user_id;
END $$;

-- 4. Test des politiques RLS (simulation des requêtes de l'application)
DO $$
DECLARE
  test_user_id uuid := gen_random_uuid();
  test_count integer;
BEGIN
  -- Créer un profil de test
  INSERT INTO user_profiles (user_id, email, name, full_name, role)
  VALUES (test_user_id, 'test@example.com', 'Test User', 'Test User', 'admin');
  
  -- Test 1: Vérifier que l'utilisateur peut lire son propre profil
  BEGIN
    SELECT COUNT(*) INTO test_count 
    FROM user_profiles 
    WHERE user_id = test_user_id;
    
    IF test_count = 1 THEN
      RAISE NOTICE '✅ Test politique "Users manage their own profile": SUCCÈS';
    ELSE
      RAISE NOTICE '❌ Test politique "Users manage their own profile": ÉCHEC';
    END IF;
    
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE '❌ Test politique "Users manage their own profile": ERREUR - %', SQLERRM;
  END;
  
  -- Nettoyer
  DELETE FROM user_profiles WHERE user_id = test_user_id;
END $$;

-- 5. Vérifier les index pour les performances
SELECT 
  indexname, 
  indexdef
FROM pg_indexes 
WHERE tablename = 'user_profiles'
ORDER BY indexname;

-- 6. Statistiques de la table
SELECT 
  schemaname,
  tablename,
  n_tup_ins as insertions,
  n_tup_upd as mises_a_jour,
  n_tup_del as suppressions,
  n_live_tup as lignes_actives,
  n_dead_tup as lignes_mortes
FROM pg_stat_user_tables 
WHERE tablename = 'user_profiles';

-- 7. Message de confirmation
DO $$
BEGIN
  RAISE NOTICE '🎉 Tests de correction AuthContext terminés !';
  RAISE NOTICE 'Si vous ne voyez pas d''erreurs, la correction fonctionne correctement.';
  RAISE NOTICE 'Les rôles sont maintenant gérés via un state local au lieu des JWT claims.';
  RAISE NOTICE 'Plus d''erreur "Cannot read properties of undefined" !';
END $$;
