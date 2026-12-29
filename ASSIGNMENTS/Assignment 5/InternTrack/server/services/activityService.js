import { ActivityLog } from '../models/ActivityLog.js';

export async function logActivity({ actor = null, action, entityType = '', entityId = '', details = '' }) {
  try {
    await ActivityLog.create({
      actor: actor?._id || null,
      actorName: actor?.name || 'System',
      actorRole: actor?.role || 'system',
      action,
      entityType,
      entityId: entityId ? String(entityId) : '',
      details,
    });
  } catch {
    // Activity logging should never fail core requests
  }
}
