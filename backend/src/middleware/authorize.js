import { ForbiddenError } from '../utils/AppError.js';

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient role permissions'));
    }
    next();
  };
}
