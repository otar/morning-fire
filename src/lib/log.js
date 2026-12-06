// Each log line of the kit is one object (D-77). Workers Logs indexes the fields of each object.

// Returns the fields of an error for a log line. JSON.stringify() of an Error gives "{}". The
// field `cause` has the fields of the cause, up to a depth of 3.
export function errorFields(error, depth = 0) {
  if (!(error instanceof Error)) {
    return { value: String(error) };
  }
  return {
    name: error.name,
    message: error.message,
    code: 'code' in error ? error.code : undefined,
    stack: error.stack,
    ...(error.cause === undefined || depth >= 3
      ? {}
      : { cause: errorFields(error.cause, depth + 1) }),
  };
}
