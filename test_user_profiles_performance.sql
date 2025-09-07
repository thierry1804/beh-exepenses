-- Script de test pour vérifier les performances et la résolution des références circulaires
-- Exécuter ce script après avoir appliqué les corrections

-- 1. Vérifier la structure de la table
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default,
  character_maximum_length
FROM information_schema.columns 
WHERE table_name = 'user_profiles' 
ORDER BY ordinal_position;

-- 2. Vérifier les contraintes
SELECT 
  tc.constraint_name, 
  tc.constraint_type,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
LEFT JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.table_name = 'user_profiles'
ORDER BY tc.constraint_type, tc.constraint_name;

-- 3. Vérifier les politiques RLS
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

-- 4. Vérifier les index
SELECT 
  indexname, 
  indexdef
FROM pg_indexes 
WHERE tablename = 'user_profiles'
ORDER BY indexname;

-- 5. Test de performance - mesurer le temps d'exécution des requêtes
-- (Ces requêtes simulent ce que fait l'application)

-- Test 1: Récupération d'un profil utilisateur
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM user_profiles 
WHERE user_id = auth.uid();

-- Test 2: Vérification du rôle admin
EXPLAIN (ANALYZE, BUFFERS)
SELECT is_user_admin(auth.uid());

-- Test 3: Récupération de tous les profils (pour un admin)
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM user_profiles 
WHERE is_user_admin(auth.uid());

-- 6. Vérifier qu'il n'y a pas de références circulaires dans les politiques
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
    WHEN depth > 5 THEN 'POSSIBLE RÉFÉRENCE CIRCULAIRE'
    ELSE 'OK'
  END as status
FROM policy_deps
WHERE depth > 3
ORDER BY depth DESC, policyname;

-- 7. Statistiques de la table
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
