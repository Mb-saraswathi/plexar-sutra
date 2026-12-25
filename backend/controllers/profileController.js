const supabase = require('../config/supabase');

const sanitizeUser = (user) => {
  const { password, ...rest } = user;
  return rest;
};

const getProfiles = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Failed to fetch profiles: ${error.message}`);
    }

    const profiles = (data || []).map(sanitizeUser);
    return res.json({ profiles });
  } catch (err) {
    return next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (req.user.id !== id && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'You can only update your own profile.' });
    }

    const updates = {};
    if (req.body.name !== undefined) updates.name = req.body.name.trim();
    if (req.body.title !== undefined) updates.title = req.body.title.trim();
    if (req.body.bio !== undefined) updates.bio = req.body.bio.trim();

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No profile fields provided to update.' });
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update profile: ${error.message}`);
    }

    return res.json({ user: sanitizeUser(data) });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getProfiles,
  updateProfile
};
