const AppError = require('./AppError');

const parseOffsetPagination = (query, defaultLimit = 20, maxLimit = 50) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const rawLimit = parseInt(query.limit, 10) || defaultLimit;
  const limit = Math.min(maxLimit, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const encodeCursor = (doc) => {
  if (!doc || !doc.createdAt || !doc._id) return null;
  const payload = JSON.stringify({
    createdAt: new Date(doc.createdAt).toISOString(),
    id: String(doc._id)
  });
  return Buffer.from(payload, 'utf8').toString('base64url');
};

const decodeCursor = (cursor) => {
  if (!cursor) return null;
  try {
    const parsed = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (!parsed.createdAt || !parsed.id) {
      throw new Error('Invalid cursor');
    }
    const date = new Date(parsed.createdAt);
    if (Number.isNaN(date.getTime())) {
      throw new Error('Invalid cursor date');
    }
    return { createdAt: date, id: parsed.id };
  } catch {
    throw new AppError('Invalid pagination cursor', 400);
  }
};

module.exports = {
  parseOffsetPagination,
  encodeCursor,
  decodeCursor
};
