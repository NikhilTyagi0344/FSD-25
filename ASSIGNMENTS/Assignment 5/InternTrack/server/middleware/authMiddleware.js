import { User } from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../utils/jwt.js';

/**
 * Requires a valid JWT cookie and loads the authenticated user into req.user.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    throw new ApiError(401, 'Authentication required. Please log in to continue.');
  }

  const decoded = verifyAuthToken(token);
  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) {
    throw new ApiError(401, 'Account not found or deactivated.');
  }

  req.user = user;
  next();
});

/**
 * Populates req.user if a valid session cookie exists, without failing public requests.
 */
export const optionalAuthenticate = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    return next();
  }
  try {
    const decoded = verifyAuthToken(token);
    const user = await User.findById(decoded.sub);
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore expired/invalid tokens on public endpoints
  }
  return next();
});

/**
 * Role-based access control guard.
 */
export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }
    return next();
  };
}
