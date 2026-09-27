export function serialUpdate<T>(
  queue: { current: Promise<unknown> },
  task: () => Promise<T>,
): Promise<T> {
  const next = queue.current.catch(() => {}).then(task);
  queue.current = next;
  return next;
}
