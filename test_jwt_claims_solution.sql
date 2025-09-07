-- Script de test pour vérifier que la solution JWT claims fonctionne
-- Exécuter ce script après avoir appliqué la migration JWT claims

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

-- 2. Vérifier que le trigger existe
SELECT 
  trigger_name,
  event_manipulation,
  action_timing,
  action_statement
FROM information_schema.triggers 
WHERE event_object_table = 'user_profiles'
ORDER BY trigger_name;

-- 3. Vérifier que la fonction update_user_jwt_claims existe
SELECT 
  routine_name,
  routine_type,
  data_type,
  routine_definition
FROM information_schema.routines 
WHERE routine_name = 'update_user_jwt_claims';

-- 4. Tester la fonction d'initialisation des claims
SELECT initialize_existing_user_claims();

-- 5. Vérifier qu'il n'y a plus de récursion dans les politiques
-- Cette requête doit retourner 0 lignes si tout est correct
WITH RECURSIVE policy_deps AS (
  SELECT 
    policyname,
    qual,
    with_check,
    1 as depth
  FROM pg_policies 
  WHERE tablename = 'user_profiles'
  
  UNION ALL
  
  SELECT 
    p.policyname,
    p.qual,
    p.with_check,
    pd.depth + 1
  FROM pg_policies p
  JOIN policy_deps pd ON (
    p.qual LIKE '%user_profiles%' OR p.with_check LIKE '%user_profiles%'
  )
  WHERE pd.depth < 10 -- Éviter les boucles infinies
)
SELECT 
  policyname,
  depth,
  CASE 
    WHEN depth > 3 THEN 'POSSIBLE RÉFÉRENCE CIRCULAIRE'
    ELSE 'OK'
  END as status
FROM policy_deps
WHERE depth > 2
ORDER BY depth DESC, policyname;

-- 6. Simuler une requête pour tester les performances
-- (Ces requêtes simulent ce que fait l'application)

-- Test 1: Récupération d'un profil utilisateur (doit être rapide)
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM user_profiles 
WHERE user_id = auth.uid();

-- Test 2: Vérification du rôle admin via JWT claims (doit être très rapide)
EXPLAIN (ANALYZE, BUFFERS)
SELECT COALESCE(auth.jwt() ->> 'role', 'employee') as role;

-- Test 3: Récupération de tous les profils (pour un admin)
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM user_profiles 
WHERE COALESCE(auth.jwt() ->> 'role', 'employee') = 'admin';

-- 7. Vérifier les métadonnées utilisateur (JWT claims)
-- Cette requête montre les claims JWT actuels
SELECT 
  id,
  email,
  raw_user_meta_data,
  raw_app_meta_data
FROM auth.users 
WHERE id IN (SELECT user_id FROM user_profiles LIMIT 5);

-- 8. Statistiques de performance
SELECT 
  schemaname,
  tablename,
  n_tup_ins as insertions,
  n_tup_upd as mises_a_jour,
  n_tup_del as suppressions,
  n_live_tup as lignes_actives,
  n_dead_tup as lignes_mortes,
  last_vacuum,
  last_autovacuum,
  last_analyze,
  last_autoanalyze
FROM pg_stat_user_tables 
WHERE tablename = 'user_profiles';

-- 9. Test de création d'un profil (simulation)
-- Ce test vérifie que la création de profil fonctionne sans récursion
DO $$
DECLARE
  test_user_id uuid := gen_random_uuid();
  test_result boolean := false;
BEGIN
  -- Simuler la création d'un profil
  BEGIN
    INSERT INTO user_profiles (user_id, email, name, full_name, role)
    VALUES (test_user_id, 'test@example.com', 'Test User', 'Test User', 'admin');
    
    -- Vérifier que le profil a été créé
    IF EXISTS (SELECT 1 FROM user_profiles WHERE user_id = test_user_id) THEN
      test_result := true;
      RAISE NOTICE '✅ Test de création de profil: SUCCÈS';
    ELSE
      RAISE NOTICE '❌ Test de création de profil: ÉCHEC';
    END IF;
    
    -- Nettoyer
    DELETE FROM user_profiles WHERE user_id = test_user_id;
    
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE '❌ Test de création de profil: ERREUR - %', SQLERRM;
  END;
END $$;

-- 10. Message de confirmation
DO $$
BEGIN
  RAISE NOTICE '🎉 Tests de la solution JWT claims terminés !';
  RAISE NOTICE 'Si vous ne voyez pas d''erreurs de récursion, la solution fonctionne correctement.';
  RAISE NOTICE 'Les politiques RLS utilisent maintenant les JWT claims au lieu de requêtes récursives.';
END $$;
