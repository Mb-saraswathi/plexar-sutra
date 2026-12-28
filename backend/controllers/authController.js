const bcrypt = require('bcryptjs');
const supabase = require('../config/supabase');
const { signToken } = require('../middleware/authMiddleware');
const { getAvatarMap } = require('./profileController');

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

    const user = users && users[0];
    if (!user) {
      return res.status(401).json({
        error: 'Invalid email or password. Try one of the quick demo buttons below.'
      });
    }

    let isMatch = false;
    if (user.password && (user.password.startsWith('$2a$') || user.password.startsWith('$2b$'))) {
      isMatch = await bcrypt.compare(password, user.password);
    } else {
      isMatch = user.password === password;
    }

    if (!isMatch) {
      return res.status(401).json({
        error: 'Invalid email or password. Try one of the quick demo buttons below.'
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
    const role = req.body.role === 'Admin' ? 'Admin' : 'Member';
    const title = role === 'Admin' ? 'Team Leader' : 'Team Member';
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

    const safeUser = sanitizeUser(data || newUser);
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
