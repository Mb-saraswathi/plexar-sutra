const supabase = require('../config/supabase');

const getLatestAnnouncement = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1);

    if (error) {
      throw new Error(`Failed to fetch announcement: ${error.message}`);
    }

    const latest = data && data[0]
      ? { text: data[0].text, by: data[0].by, date: data[0].date }
      : null;

    return res.json({ announcement: latest });
  } catch (err) {
    return next(err);
  }
};

const createAnnouncement = async (req, res, next) => {
  try {
    const text = req.body.text.trim();
    const { data: profile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', req.user.id)
      .single();

    const authorName = (profile && profile.name) || req.user.name;
    const row = {
      id: `a-${Date.now()}`,
      text,
      by: `${authorName} (Team Leader)`,
      date: new Date().toISOString().slice(0, 10)
    };

    const { data, error } = await supabase
      .from('announcements')
      .insert(row)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to post announcement: ${error.message}`);
    }

    return res.status(201).json({
      announcement: { text: data.text, by: data.by, date: data.date }
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getLatestAnnouncement,
  createAnnouncement
};
