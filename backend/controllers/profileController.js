const supabase = require('../config/supabase');

const STORAGE_BUCKET = 'deliverables';

const sanitizeUser = (user) => {
  const { password, ...rest } = user;
  return rest;
};

const ensureBucket = async () => {
  const { error } = await supabase.storage.getBucket(STORAGE_BUCKET);
  if (error) {
    await supabase.storage.createBucket(STORAGE_BUCKET, { public: true });
  }
};

const getAvatarMap = async () => {
  const map = {};
  try {
    const { data, error } = await supabase.storage.from(STORAGE_BUCKET).list('avatars', {
      limit: 200
    });
    if (error || !Array.isArray(data)) return map;

    for (const item of data) {
      if (!item.name) continue;
      const userId = item.name.replace(/\.[^.]+$/, '');
      const { data: pub } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(`avatars/${item.name}`);
      if (pub?.publicUrl) {
        const version = item.updated_at ? encodeURIComponent(item.updated_at) : Date.now();
        map[userId] = `${pub.publicUrl}?v=${version}`;
      }
    }
  } catch (e) {
    // ignore storage listing errors
  }
  return map;
};

const getProfiles = async (req, res, next) => {
  try {
    const [{ data, error }, avatarMap] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: true }),
      getAvatarMap()
    ]);

    if (error) {
      throw new Error(`Failed to fetch profiles: ${error.message}`);
    }

    const profiles = (data || []).map((u) => ({
      ...sanitizeUser(u),
      avatar: avatarMap[u.id] || ''
    }));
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
    if (req.body.email !== undefined) updates.email = req.body.email.trim().toLowerCase();
    if (req.body.title !== undefined) updates.title = req.body.title.trim();
    if (req.body.bio !== undefined) updates.bio = req.body.bio.trim();

    let avatarUrl;
    if (req.body.avatar !== undefined) {
      await ensureBucket();
      const avatarPath = `avatars/${id}.jpg`;
      if (!req.body.avatar) {
        await supabase.storage.from(STORAGE_BUCKET).remove([avatarPath]);
        avatarUrl = '';
      } else if (typeof req.body.avatar === 'string' && req.body.avatar.startsWith('data:image/')) {
        const base64Data = req.body.avatar.split(',')[1] || '';
        const buffer = Buffer.from(base64Data, 'base64');
        const { error: uploadErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(avatarPath, buffer, {
            contentType: 'image/jpeg',
            upsert: true
          });
        if (uploadErr) {
          throw new Error(`Failed to upload profile photo: ${uploadErr.message}`);
        }
        const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(avatarPath);
        avatarUrl = pub?.publicUrl ? `${pub.publicUrl}?v=${Date.now()}` : '';
      }
    }

    if (Object.keys(updates).length === 0 && avatarUrl === undefined) {
      return res.status(400).json({ error: 'No profile fields provided to update.' });
    }

    let userRecord;
    if (Object.keys(updates).length > 0) {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update profile: ${error.message}`);
      }
      userRecord = data;
    } else {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        throw new Error(`Failed to fetch profile: ${error.message}`);
      }
      userRecord = data;
    }

    if (avatarUrl === undefined) {
      const avatarMap = await getAvatarMap();
      avatarUrl = avatarMap[id] || '';
    }

    return res.json({
      user: {
        ...sanitizeUser(userRecord),
        avatar: avatarUrl
      }
    });
  } catch (err) {
    return next(err);
  }
};

const deleteProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (req.user.id !== id && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'You can only remove your own profile.' });
    }

    const { data: existing, error: findError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', id)
      .single();

    if (findError || !existing) {
      return res.status(404).json({ error: 'Profile not found.' });
    }

    const { error } = await supabase.from('profiles').delete().eq('id', id);
    if (error) {
      throw new Error(`Failed to remove profile: ${error.message}`);
    }

    try {
      await supabase.storage.from(STORAGE_BUCKET).remove([`avatars/${id}.jpg`]);
    } catch (e) {
      // ignore storage cleanup errors
    }

    return res.json({ message: 'Profile removed.', id });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getProfiles,
  updateProfile,
  deleteProfile,
  getAvatarMap
};
