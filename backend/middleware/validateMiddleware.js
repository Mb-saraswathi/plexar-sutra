const createValidationError = (message) => {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
};

const isNonEmptyString = (val) => typeof val === 'string' && val.trim().length > 0;

const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    return next(createValidationError('Email and password are required.'));
  }
  return next();
};

const validateSignup = (req, res, next) => {
  const { name, email, password, role } = req.body || {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!isNonEmptyString(name)) {
    return next(createValidationError('Full name is required.'));
  }
  if (!isNonEmptyString(email) || !emailRegex.test(email.trim())) {
    return next(createValidationError('A valid email address is required.'));
  }
  if (!isNonEmptyString(password) || password.trim().length < 6) {
    return next(createValidationError('Password must be at least 6 characters.'));
  }
  if (role && !['Guest', 'Member', 'Admin'].includes(role)) {
    return next(createValidationError('Role must be Guest, Member, or Admin.'));
  }
  return next();
};

const validateWorkCreate = (req, res, next) => {
  const { title, pillar, topic, date, selectedPerson } = req.body || {};
  const validPillars = ['Awareness Content', 'Educational Categories', 'Infotainment'];

  if (!isNonEmptyString(title)) {
    return next(createValidationError('Work title is required.'));
  }
  if (!validPillars.includes(pillar)) {
    return next(createValidationError('Valid content pillar is required.'));
  }
  if (!isNonEmptyString(topic)) {
    return next(createValidationError('Topic or category is required.'));
  }
  if (!isNonEmptyString(selectedPerson)) {
    return next(createValidationError('Selected person is required.'));
  }
  if (!isNonEmptyString(date)) {
    return next(createValidationError('Completion date is required.'));
  }
  return next();
};

const validateWorkUpdate = (req, res, next) => {
  const { status } = req.body || {};
  if (status !== undefined && !['Pending', 'Approved', 'Revision'].includes(status)) {
    return next(createValidationError('Status must be Pending, Approved, or Revision.'));
  }
  return next();
};

const validateTaskCreate = (req, res, next) => {
  const { title, assigneeId, priority, due } = req.body || {};
  if (!isNonEmptyString(title)) {
    return next(createValidationError('Task title is required.'));
  }
  if (!isNonEmptyString(assigneeId)) {
    return next(createValidationError('Assignee is required.'));
  }
  if (priority && !['High', 'Medium', 'Low'].includes(priority)) {
    return next(createValidationError('Priority must be High, Medium, or Low.'));
  }
  if (!isNonEmptyString(due)) {
    return next(createValidationError('Due date is required.'));
  }
  return next();
};

const validateTaskUpdate = (req, res, next) => {
  const { status } = req.body || {};
  if (!['Open', 'In Progress', 'Done'].includes(status)) {
    return next(createValidationError('Task status must be Open, In Progress, or Done.'));
  }
  return next();
};

const validateAnnouncement = (req, res, next) => {
  const { text } = req.body || {};
  if (!isNonEmptyString(text)) {
    return next(createValidationError('Announcement message is required.'));
  }
  return next();
};

const validateProfileUpdate = (req, res, next) => {
  const { name } = req.body || {};
  if (name !== undefined && !isNonEmptyString(name)) {
    return next(createValidationError('Name cannot be empty.'));
  }
  return next();
};

module.exports = {
  validateLogin,
  validateSignup,
  validateWorkCreate,
  validateWorkUpdate,
  validateTaskCreate,
  validateTaskUpdate,
  validateAnnouncement,
  validateProfileUpdate
};
