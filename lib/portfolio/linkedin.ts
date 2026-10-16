// A saved profile URL is self-declared, not an OAuth connection or identity proof.
export function linkedinProfileUrl(value: string): string {
  const text = value.trim();
  if (!text || text.length > 512 || /[\u0000-\u0020\u007f<>\\]/.test(text)) return '';
  try {
    const url = new URL(text);
    if (url.protocol !== 'https:' || !['linkedin.com', 'www.linkedin.com'].includes(url.hostname) || url.port || url.username || url.password || url.search || url.hash) return '';
    const match = /^\/in\/([^/]+)\/?$/.exec(url.pathname);
    if (!match) return '';
    const handle = decodeURIComponent(match[1]);
    if (!handle || handle.length > 200 || /[\s\u0000-\u001f\u007f/\\%?#<>]/.test(handle)) return '';
    return 'https://www.linkedin.com/in/' + encodeURIComponent(handle);
  } catch { return ''; }
}
