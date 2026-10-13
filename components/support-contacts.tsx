import { contacts } from '@/lib/site-config';

export function SupportContacts() {
  return <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
    <span>Support: <a className="underline underline-offset-4" href={`mailto:${contacts.support}`}>{contacts.support}</a></span>
    <span>General enquiries: <a className="underline underline-offset-4" href={`mailto:${contacts.official}`}>{contacts.official}</a></span>
  </div>;
}
