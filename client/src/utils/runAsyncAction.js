export function runAsyncAction(action) {
  // Page handlers already set user-facing status messages on failure.
  void Promise.resolve()
    .then(action)
    .catch(() => {});
}
