const supabase = require('../config/supabase');

const formatTaskFromDB = (t) => ({
  id: t.id,
  title: t.title,
  assigneeId: t.assignee_id,
  assigneeName: t.assignee_name,
  priority: t.priority,
  due: t.due,
  status: t.status
});

const getTasks = async (req, res, next) => {
  try {
    let query = supabase.from('tasks').select('*').order('created_at', { ascending: true });
    if (req.user.role !== 'Admin') {
      query = query.eq('assignee_id', req.user.id);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Failed to fetch tasks: ${error.message}`);
    }

    return res.json({ tasks: (data || []).map(formatTaskFromDB) });
  } catch (err) {
    return next(err);
  }
};

const createTask = async (req, res, next) => {
  try {
    const { title, assigneeId, priority = 'Medium', due } = req.body;

    const { data: assignee } = await supabase
      .from('profiles')
      .select('id, name')
      .eq('id', assigneeId)
      .single();

    const taskRow = {
      id: `t-${Date.now()}`,
      title: title.trim(),
      assignee_id: assigneeId,
      assignee_name: (assignee && assignee.name) || 'Member',
      priority,
      due,
      status: 'Open'
    };

    const { data, error } = await supabase
      .from('tasks')
      .insert(taskRow)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to assign task: ${error.message}`);
    }

    return res.status(201).json({ task: formatTaskFromDB(data) });
  } catch (err) {
    return next(err);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const { data: existing, error: findError } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', id)
      .single();

    if (findError || !existing) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    if (existing.assignee_id !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Not authorized to update this task.' });
    }

    if (status === 'Done') {
      const { error: deleteError } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (deleteError) {
        throw new Error(`Failed to remove completed task: ${deleteError.message}`);
      }

      return res.json({ deleted: true, id, task: null });
    }

    const { data, error } = await supabase
      .from('tasks')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update task: ${error.message}`);
    }

    return res.json({ task: formatTaskFromDB(data) });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask
};
