const supabase = require('../config/supabase');

const formatWorkFromDB = (w) => {
  let extLink = w.link || '';
  let fileData = '';
  if (extLink.startsWith('data:')) {
    fileData = extLink;
    extLink = '';
  } else if (extLink.startsWith('{"url":')) {
    try {
      const parsed = JSON.parse(extLink);
      extLink = parsed.url || '';
      fileData = parsed.fileData || '';
    } catch (e) {
      // keep raw link if JSON parse fails
    }
  }
  return {
    id: w.id,
    title: w.title,
    pillar: w.pillar,
    topic: w.topic,
    ownerId: w.owner_id,
    ownerName: w.owner_name,
    date: w.date,
    notes: w.notes || '',
    fileName: w.file_name || '',
    fileData,
    link: extLink,
    status: w.status,
    feedback: w.feedback || ''
  };
};

const packLinkValue = (rawLink, fileData) => {
  const cleanLink = (rawLink || '').trim();
  const cleanData = fileData || '';
  if (cleanLink && cleanData) {
    return JSON.stringify({ url: cleanLink, fileData: cleanData });
  }
  return cleanData || cleanLink;
};

const getWorks = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('works')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Failed to fetch works: ${error.message}`);
    }

    return res.json({ works: (data || []).map(formatWorkFromDB) });
  } catch (err) {
    return next(err);
  }
};

const createWork = async (req, res, next) => {
  try {
    const { title, pillar, topic, date, notes, fileName, fileData, link } = req.body;

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, name')
      .eq('id', req.user.id)
      .single();

    const ownerName = (profile && profile.name) || req.user.name;
    const sbLinkValue = packLinkValue(link, fileData);

    const workRow = {
      id: `w-${Date.now()}`,
      title: title.trim(),
      pillar,
      topic,
      owner_id: req.user.id,
      owner_name: ownerName,
      date,
      notes: notes.trim(),
      file_name: fileName || '',
      link: sbLinkValue,
      status: 'Pending',
      feedback: ''
    };

    const { data, error } = await supabase
      .from('works')
      .insert(workRow)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to upload work: ${error.message}`);
    }

    return res.status(201).json({ work: formatWorkFromDB(data) });
  } catch (err) {
    return next(err);
  }
};

const updateWork = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data: existing, error: findError } = await supabase
      .from('works')
      .select('*')
      .eq('id', id)
      .single();

    if (findError || !existing) {
      return res.status(404).json({ error: 'Work item not found.' });
    }

    const isAdmin = req.user.role === 'Admin';
    const isOwner = existing.owner_id === req.user.id;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ error: 'Not authorized to update this deliverable.' });
    }

    const updates = {};

    if (req.body.status !== undefined || req.body.feedback !== undefined) {
      if (!isAdmin) {
        return res.status(403).json({ error: 'Only Team Leader (Admin) can review or change status.' });
      }
      if (req.body.status !== undefined) updates.status = req.body.status;
      if (req.body.feedback !== undefined) updates.feedback = req.body.feedback.trim();
    }

    if (req.body.fileName !== undefined || req.body.fileData !== undefined || req.body.link !== undefined) {
      const formatted = formatWorkFromDB(existing);
      const nextFileName = req.body.fileName !== undefined ? req.body.fileName : formatted.fileName;
      const nextFileData = req.body.fileData !== undefined ? req.body.fileData : formatted.fileData;
      const nextLink = req.body.link !== undefined ? req.body.link : formatted.link;
      updates.file_name = nextFileName;
      updates.link = packLinkValue(nextLink, nextFileData);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid update fields provided.' });
    }

    const { data, error } = await supabase
      .from('works')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update work: ${error.message}`);
    }

    return res.json({ work: formatWorkFromDB(data) });
  } catch (err) {
    return next(err);
  }
};

const deleteWork = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data: existing, error: findError } = await supabase
      .from('works')
      .select('id, owner_id')
      .eq('id', id)
      .single();

    if (findError || !existing) {
      return res.status(404).json({ error: 'Work item not found.' });
    }

    if (existing.owner_id !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Not authorized to delete this upload.' });
    }

    const { error } = await supabase.from('works').delete().eq('id', id);
    if (error) {
      throw new Error(`Failed to delete work: ${error.message}`);
    }

    return res.json({ message: 'Upload removed.', id });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getWorks,
  createWork,
  updateWork,
  deleteWork
};
