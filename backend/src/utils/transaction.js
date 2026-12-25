const mongoose = require('mongoose');

/**
 * Executes an operation inside a MongoDB transaction if the connected topology
 * supports sessions/transactions (replica set or mongos). Otherwise falls back
 * to executing without a transaction so standalone dev/test instances work seamlessly.
 *
 * @template T
 * @param {(session: import('mongoose').ClientSession | null) => Promise<T>} work
 * @returns {Promise<T>}
 */
const withTransaction = async (work) => {
  const client = mongoose.connection.getClient?.();
  const topologyType = client?.topology?.description?.type;
  const supportsTransactions =
    topologyType === 'ReplicaSetWithPrimary' ||
    topologyType === 'ReplicaSetNoPrimary' ||
    topologyType === 'Sharded';

  if (!supportsTransactions) {
    return work(null);
  }

  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
};

module.exports = { withTransaction };
