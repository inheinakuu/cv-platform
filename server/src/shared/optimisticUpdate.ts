import { VersionConflictError } from './ApiError';

interface VersionedDelegate {
  updateMany(args: { where: Record<string, unknown>; data: Record<string, unknown> }): Promise<{ count: number }>;
}

/**
 * Updates a row only if its `version` still matches `expectedVersion`, then bumps it.
 * Throws VersionConflictError (409) if another write already moved the version on.
 */
export async function updateWithVersion(
  delegate: VersionedDelegate,
  where: Record<string, unknown>,
  expectedVersion: number,
  data: Record<string, unknown>,
): Promise<void> {
  const result = await delegate.updateMany({
    where: { ...where, version: expectedVersion },
    data: { ...data, version: { increment: 1 } },
  });

  if (result.count === 0) {
    throw new VersionConflictError();
  }
}
