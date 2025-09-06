import { supabase } from '../lib/supabase';

export const checkDatabaseSetup = async () => {
  try {
    console.log('🔍 Vérification de la configuration de la base de données...');
    
    // Vérifier si l'utilisateur actuel a un profil
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.log('❌ Aucun utilisateur connecté');
      return { success: false, error: 'Aucun utilisateur connecté' };
    }
    
    console.log('✅ Utilisateur connecté:', user.email);
    
    // Vérifier le profil utilisateur
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();
    
    if (profileError || !profile) {
      console.log('⚠️ Profil utilisateur manquant, création en cours...');
      
      // Créer un profil par défaut (admin pour le premier utilisateur)
      const { data: existingProfiles } = await supabase
        .from('user_profiles')
        .select('id')
        .limit(1);
      
      const isFirstUser = !existingProfiles || existingProfiles.length === 0;
      const role = isFirstUser ? 'admin' : 'employee';
      
      const { error: createError } = await supabase
        .from('user_profiles')
        .insert([{
          user_id: user.id,
          role,
          full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Utilisateur'
        }]);
      
      if (createError) {
        console.error('❌ Erreur lors de la création du profil:', createError);
        return { success: false, error: createError.message };
      }
      
      console.log(`✅ Profil créé avec le rôle: ${role}`);
    } else {
      console.log('✅ Profil utilisateur trouvé:', profile.role);
    }
    
    // Vérifier les catégories
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('id, name')
      .limit(1);
    
    if (categoriesError) {
      console.error('❌ Erreur lors de la vérification des catégories:', categoriesError);
      return { success: false, error: categoriesError.message };
    }
    
    console.log('✅ Table des catégories accessible');
    
    // Vérifier les fournisseurs
    const { data: suppliers, error: suppliersError } = await supabase
      .from('suppliers')
      .select('id, name')
      .limit(1);
    
    if (suppliersError) {
      console.error('❌ Erreur lors de la vérification des fournisseurs:', suppliersError);
      return { success: false, error: suppliersError.message };
    }
    
    console.log('✅ Table des fournisseurs accessible');
    
    // Vérifier les dépenses
    const { data: expenses, error: expensesError } = await supabase
      .from('expenses')
      .select('id')
      .limit(1);
    
    if (expensesError) {
      console.error('❌ Erreur lors de la vérification des dépenses:', expensesError);
      return { success: false, error: expensesError.message };
    }
    
    console.log('✅ Table des dépenses accessible');
    
    console.log('🎉 Configuration de la base de données OK');
    return { success: true };
    
  } catch (error: any) {
    console.error('❌ Erreur lors de la vérification:', error);
    return { success: false, error: error.message };
  }
};
