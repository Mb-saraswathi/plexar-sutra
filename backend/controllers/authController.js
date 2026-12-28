const bcrypt = require('bcryptjs');
const supabase = require('../config/supabase');
const { signToken } = require('../middleware/authMiddleware');
const { getAvatarMap } = require('./profileController');

const DEMO_TEAM_ACCOUNTS = [
  {
    id: 'u-rahul',
    name: 'Sai Rahul',
    email: 'rahul@plexarsutra.com',
    password: 'rahul123',
    role: 'Admin',
    title: 'Team Leader',
    bio: 'Project Lead & Quality Review Admin',
    joined: '2026-01-10'
  },
  {
    id: 'u-mohan',
    name: 'Mohan',
    email: 'mohan@plexarsutra.com',
    password: 'mohan123',
    role: 'Member',
    title: 'Team Member',
    bio: 'Educational Categories & Course Research',
    joined: '2026-01-12'
  },
  {
    id: 'u-akash',
    name: 'Akash',
    email: 'akash@plexarsutra.com',
    password: 'akash123',
    role: 'Member',
    title: 'Team Member • Editor',
    bio: 'Video Editing & Post-Production',
    joined: '2026-01-12'
  },
  {
    id: 'u-saraswathi',
    name: 'Saraswathi',
    email: 'saraswathi@plexarsutra.com',
    password: 'saraswathi123',
    role: 'Member',
    title: 'Team Member • Script Writer',
    bio: 'Script Writing & Awareness Content',
    joined: '2026-01-14'
  },
  {
    id: 'u-rahul-editor',
    name: 'Rahul',
    email: 'rahul.editor@plexarsutra.com',
    password: 'rahuleditor123',
    role: 'Member',
    title: 'Team Member • Editor',
    bio: 'Video & Content Editor — Editing & Post-Production',
    joined: '2026-12-24'
  }
];

const sanitizeUser = (user) => {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
};

const login = async (req, res, next) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;

    const { data: users, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('email', email)
      .limit(1);

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    let user = users && users[0];

    // If a core demo account was removed or not yet seeded, restore it on valid demo login
    if (!user) {
      const demo = DEMO_TEAM_ACCOUNTS.find(
        (d) => d.email === email && d.password === password
      );
      if (demo) {
        const { data: inserted, error: insertErr } = await supabase
          .from('profiles')
          .upsert(demo, { onConflict: 'id' })
          .select()
          .single();
        if (insertErr) {
          throw new Error(`Database error: ${insertErr.message}`);
        }
        user = inserted || demo;
      }
    }

    if (!user) {
      return res.status(401).json({
        error: 'No account found for this email. Please click "Create Account" to register.'
      });
    }

    let isMatch = false;
    if (user.password && (user.password.startsWith('$2a$') || user.password.startsWith('$2b$'))) {
      isMatch = await bcrypt.compare(password, user.password);
    } else {
      isMatch = user.password === password;
      if (isMatch) {
        // Upgrade legacy plaintext password to bcrypt hash on successful login
        const hashed = await bcrypt.hash(password, 10);
        await supabase.from('profiles').update({ password: hashed }).eq('id', user.id);
      }
    }

    if (!isMatch) {
      return res.status(401).json({
        error: 'Incorrect password. Please check your password and try again.'
      });
    }

    const avatarMap = await getAvatarMap();
    const safeUser = { ...sanitizeUser(user), avatar: avatarMap[user.id] || '' };
    const token = signToken(safeUser);
    return res.json({ token, user: safeUser });
  } catch (err) {
    return next(err);
  }
};

const signup = async (req, res, next) => {
  try {
    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;
    const role = ['Guest', 'Member', 'Admin'].includes(req.body.role) ? req.body.role : 'Guest';
    const title =
      role === 'Admin'
        ? 'Team Leader'
        : role === 'Member'
          ? 'Team Member'
          : 'Guest User';
    const bio = (req.body.bio || '').trim() || title;

    const { data: existing, error: lookupError } = await supabase
      .from('profiles')
      .select('id')
      .ilike('email', email)
      .limit(1);

    if (lookupError) {
      throw new Error(`Database error: ${lookupError.message}`);
    }

    if (existing && existing.length > 0) {
      return res.status(409).json({
        error: 'An account with this email already exists. Please log in.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: `u-${Date.now()}`,
      name,
      email,
      password: hashedPassword,
      role,
      title,
      bio,
      joined: new Date().toISOString().slice(0, 10)
    };

    const { data, error: insertError } = await supabase
      .from('profiles')
      .insert(newUser)
      .select()
      .single();

    if (insertError) {
      throw new Error(`Failed to create profile: ${insertError.message}`);
    }

    const safeUser = { ...sanitizeUser(data || newUser), avatar: '' };
    const token = signToken(safeUser);
    return res.status(201).json({ token, user: safeUser });
  } catch (err) {
    return next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const { data: user, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .single();

    if (error || !user) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    const avatarMap = await getAvatarMap();
    return res.json({ user: { ...sanitizeUser(user), avatar: avatarMap[user.id] || '' } });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  login,
  signup,
  getMe
};
