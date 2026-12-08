export function success(res, { status = 200, message = 'OK', data = null, meta } = {}) {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(status).json(body);
}

export function created(res, { message = 'Created', data = null } = {}) {
  return success(res, { status: 201, message, data });
}
