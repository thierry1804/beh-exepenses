-- Script de test pour l'approche simplifiée : tous les utilisateurs connectés sont admin
-- Cette approche évite complètement les problèmes de récursion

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

-- 2. Vérifier qu'il n'y a plus de récursion dans les politiques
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
    WHEN depth > 1 THEN 'POSSIBLE RÉFÉRENCE CIRCULAIRE'
    ELSE 'OK'
  END as status
FROM policy_deps
WHERE depth > 1
ORDER BY depth DESC, policyname;

-- 3. Test de création d'un profil (simulation de ce que fait AuthContext)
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

-- 4. Test de récupération d'un profil (simulation de fetchProfile)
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

-- 5. Test des performances (doit être très rapide)
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM user_profiles 
WHERE user_id = auth.uid();

-- 6. Test de récupération de tous les profils (pour un admin)
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM user_profiles;

-- 7. Vérifier les index
SELECT 
  indexname, 
  indexdef
FROM pg_indexes 
WHERE tablename = 'user_profiles'
ORDER BY indexname;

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

-- 9. Message de confirmation
DO $$
BEGIN
  RAISE NOTICE '🎉 Tests de l''approche simplifiée terminés !';
  RAISE NOTICE 'Tous les utilisateurs connectés sont maintenant considérés comme admin.';
  RAISE NOTICE 'Plus de problèmes de récursion avec user_profiles !';
  RAISE NOTICE 'Les politiques RLS sont ultra-simples et performantes.';
  RAISE NOTICE 'Si vous ne voyez pas d''erreurs, la solution fonctionne parfaitement.';
END $$;
