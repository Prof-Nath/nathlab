// Shared metadata boundary for the player, public catalog and authoring preflight.
// File existence, caption timing/accuracy and YouTube availability require separate checks.
export function validPublishedMetadata(value: unknown): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const v = value as Record<string, unknown>;
  const asset = (path: unknown, extensions: string) => typeof path === 'string' &&
    new RegExp('^/media/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+(?:\\.[a-zA-Z0-9_-]+)*\\.(?:' + extensions + ')$').test(path) && !path.includes('/../');
  if (v.status !== 'published' || typeof v.id !== 'string' || !v.id.trim() ||
      typeof v.title !== 'string' || !v.title.trim() || typeof v.transcript !== 'string' || v.transcript.trim().length <= 80 ||
      typeof v.durationSeconds !== 'number' || !Number.isFinite(v.durationSeconds) || v.durationSeconds <= 0 ||
      typeof v.reviewedOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v.reviewedOn) ||
      !Number.isFinite(Date.parse(v.reviewedOn)) || Date.parse(v.reviewedOn) > Date.now() ||
      new Date(v.reviewedOn).toISOString().slice(0, 10) !== v.reviewedOn) return false;
  const p = v.placement as Record<string, unknown> | undefined;
  if (!p || !['skill', 'lesson', 'module'].includes(String(p.kind)) || typeof p.id !== 'string' || !p.id.trim()) return false;
  // Exactly one delivery mechanism. A valid-looking YouTube ID is not proof of review or availability.
  if (v.youtubeId !== undefined) {
    if (v.src !== undefined || typeof v.youtubeId !== 'string' || !/^[A-Za-z0-9_-]{11}$/.test(v.youtubeId)) return false;
  } else if (!asset(v.src, 'mp4|webm')) return false;
  if (v.poster !== undefined && !asset(v.poster, 'png|jpg|webp')) return false;
  return Array.isArray(v.captions) && v.captions.length > 0 && v.captions.every(track => {
    if (!track || typeof track !== 'object' || Array.isArray(track)) return false;
    return asset(track.src, 'vtt') && typeof track.language === 'string' &&
      /^[a-z]{2,3}(?:-[a-zA-Z0-9]+)*$/.test(track.language) && typeof track.label === 'string' && !!track.label.trim();
  });
}
