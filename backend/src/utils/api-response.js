export function ok(data = {}, message = "ok") {
  return {
    success: true,
    message,
    data
  };
}

export function fail({ message = "error", code = "BAD_REQUEST", details = null } = {}) {
  return {
    success: false,
    message,
    error: {
      code,
      details
    }
  };
}
