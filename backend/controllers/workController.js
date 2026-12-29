const supabase = require('../config/supabase');

const formatWorkFromDB = (w) => {
  let extLink = w.link || '';
  let fileData = '';
  let videoUrl = '';
  let videoName = '';
  let selectedPerson = '';
  let personPhoto = '';
  let youtubeChannel = '';
  if (extLink.startsWith('data:')) {
    fileData = extLink;
    extLink = '';
  } else if (extLink.startsWith('{')) {
    try {
      const parsed = JSON.parse(extLink);
      extLink = parsed.url || '';
      fileData = parsed.fileData || '';
      videoUrl = parsed.videoUrl || '';
      videoName = parsed.videoName || '';
      selectedPerson = parsed.selectedPerson || '';
      personPhoto = parsed.personPhoto || '';
      youtubeChannel = parsed.youtubeChannel || '';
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
    hasFile: Boolean(fileData || videoUrl),
    videoUrl,
    videoName,
    link: extLink,
    selectedPerson,
    personPhoto,
    youtubeChannel,
    status: w.status,
    feedback: w.feedback || ''
  };
};

const packLinkValue = (
  rawLink,
  fileData,
  selectedPerson,
  personPhoto,
  youtubeChannel,
  videoUrl,
  videoName
) => {
  const cleanLink = (rawLink || '').trim();
  const cleanData = fileData || '';
  const cleanVideoUrl = (videoUrl || '').trim();
  const cleanVideoName = (videoName || '').trim();
  const cleanPerson = (selectedPerson || '').trim();
  const cleanPhoto = personPhoto || '';
  const cleanYoutube = (youtubeChannel || '').trim();
  if (
    cleanPerson ||
    cleanPhoto ||
    cleanYoutube ||
    cleanVideoUrl ||
    cleanVideoName ||
    (cleanLink && cleanData)
  ) {
    return JSON.stringify({
      url: cleanLink,
      fileData: cleanData,
      ...(cleanVideoUrl ? { videoUrl: cleanVideoUrl } : {}),
      ...(cleanVideoName ? { videoName: cleanVideoName } : {}),
      ...(cleanPerson ? { selectedPerson: cleanPerson } : {}),
      ...(cleanPhoto ? { personPhoto: cleanPhoto } : {}),
      ...(cleanYoutube ? { youtubeChannel: cleanYoutube } : {})
    });
  }
  return cleanData || cleanLink;
};

const getWorks = async (req, res, next) => {
  try {
    const includeFiles = req.query.includeFiles === 'true';

    if (includeFiles) {
      const { data, error } = await supabase
        .from('works')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        throw new Error(`Failed to fetch works: ${error.message}`);
      }

      return res.json({ works: (data || []).map(formatWorkFromDB) });
    }

    // Exclude the heavy `link` column (can contain multi-MB base64 PDFs per row)
    // so listing 80+ works returns in milliseconds on Render/Vercel without OOM or timeout.
    const { data, error } = await supabase
      .from('works')
      .select('id, title, pillar, topic, owner_id, owner_name, date, notes, file_name, status, feedback, created_at')
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Failed to fetch works: ${error.message}`);
    }

    const works = (data || []).map((w) => ({
      id: w.id,
      title: w.title,
      pillar: w.pillar,
      topic: w.topic,
      ownerId: w.owner_id,
      ownerName: w.owner_name,
      date: w.date,
      notes: w.notes || '',
      fileName: w.file_name || '',
      fileData: '',
      hasFile: Boolean(w.file_name),
      videoUrl: '',
      videoName: '',
      link: '',
      selectedPerson: '',
      personPhoto: '',
      youtubeChannel: '',
      status: w.status,
      feedback: w.feedback || ''
    }));

    return res.json({ works });
  } catch (err) {
    return next(err);
  }
};

const getWorkById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('works')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Work item not found.' });
    }

    return res.json({ work: formatWorkFromDB(data) });
  } catch (err) {
    return next(err);
  }
};

const STORAGE_BUCKET = 'deliverables';

const createUploadUrl = async (req, res, next) => {
  try {
    const rawName = String(req.body?.fileName || 'video.mp4');
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `videos/${req.user.id}/${Date.now()}-${safeName}`;

    const { error: bucketError } = await supabase.storage.getBucket(STORAGE_BUCKET);
    if (bucketError) {
      const { error: createBucketError } = await supabase.storage.createBucket(STORAGE_BUCKET, {
        public: true
      });
      if (createBucketError && !String(createBucketError.message || '').includes('already exists')) {
        throw new Error(`Storage bucket error: ${createBucketError.message}`);
      }
    }

    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUploadUrl(filePath);

    if (error || !data?.signedUrl) {
      throw new Error(`Failed to create upload URL: ${error?.message || 'Unknown error'}`);
    }

    const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);

    return res.json({
      signedUrl: data.signedUrl,
      path: data.path,
      publicUrl: pub?.publicUrl || ''
    });
  } catch (err) {
    return next(err);
  }
};

const createWork = async (req, res, next) => {
  try {
    const {
      title,
      pillar,
      topic,
      date,
      notes,
      fileName,
      fileData,
      videoUrl,
      videoName,
      link,
      selectedPerson,
      personPhoto,
      youtubeChannel
    } = req.body;

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, name')
      .eq('id', req.user.id)
      .single();

    const ownerName = (profile && profile.name) || req.user.name;
    const sbLinkValue = packLinkValue(
      link,
      fileData,
      selectedPerson,
      personPhoto,
      youtubeChannel,
      videoUrl,
      videoName
    );

    const workRow = {
      id: `w-${Date.now()}`,
      title: title.trim(),
      pillar,
      topic,
      owner_id: req.user.id,
      owner_name: ownerName,
      date,
      notes: (notes || '').trim(),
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
    const isTeamMember = req.user.role === 'Member';
    const isOwner = existing.owner_id === req.user.id;

    if (!isAdmin && !isTeamMember && !isOwner) {
      return res.status(403).json({ error: 'Not authorized to update this deliverable.' });
    }

    const updates = {};

    if (req.body.title !== undefined) updates.title = String(req.body.title).trim();
    if (req.body.pillar !== undefined) updates.pillar = req.body.pillar;
    if (req.body.topic !== undefined) updates.topic = req.body.topic;
    if (req.body.date !== undefined) updates.date = req.body.date;
    if (req.body.notes !== undefined) updates.notes = String(req.body.notes || '').trim();

    if (req.body.status !== undefined || req.body.feedback !== undefined) {
      if (!isAdmin) {
        return res.status(403).json({ error: 'Only Team Leader (Admin) can review or change status.' });
      }
      if (req.body.status !== undefined) updates.status = req.body.status;
      if (req.body.feedback !== undefined) updates.feedback = req.body.feedback.trim();
    }

    if (
      req.body.fileName !== undefined ||
      req.body.fileData !== undefined ||
      req.body.videoUrl !== undefined ||
      req.body.videoName !== undefined ||
      req.body.link !== undefined ||
      req.body.selectedPerson !== undefined ||
      req.body.personPhoto !== undefined ||
      req.body.youtubeChannel !== undefined
    ) {
      const formatted = formatWorkFromDB(existing);
      const nextFileName = req.body.fileName !== undefined ? req.body.fileName : formatted.fileName;
      const nextFileData = req.body.fileData !== undefined ? req.body.fileData : formatted.fileData;
      const nextVideoUrl = req.body.videoUrl !== undefined ? req.body.videoUrl : formatted.videoUrl;
      const nextVideoName = req.body.videoName !== undefined ? req.body.videoName : formatted.videoName;
      const nextLink = req.body.link !== undefined ? req.body.link : formatted.link;
      const nextSelectedPerson =
        req.body.selectedPerson !== undefined ? req.body.selectedPerson : formatted.selectedPerson;
      const nextPersonPhoto =
        req.body.personPhoto !== undefined ? req.body.personPhoto : formatted.personPhoto;
      const nextYoutubeChannel =
        req.body.youtubeChannel !== undefined ? req.body.youtubeChannel : formatted.youtubeChannel;
      updates.file_name = nextFileName;
      updates.link = packLinkValue(
        nextLink,
        nextFileData,
        nextSelectedPerson,
        nextPersonPhoto,
        nextYoutubeChannel,
        nextVideoUrl,
        nextVideoName
      );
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

    const canDelete =
      req.user.role === 'Admin' ||
      req.user.role === 'Member' ||
      existing.owner_id === req.user.id;

    if (!canDelete) {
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
  getWorkById,
  createUploadUrl,
  createWork,
  updateWork,
  deleteWork
};
