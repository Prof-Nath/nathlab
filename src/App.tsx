import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Globe2,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Sparkles,
  SquarePen,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '@appdeploy/client';

type Message = {
  role: 'user' | 'assistant';
  text: string;
  simulated?: boolean;
};
type Chat = { id: string; title: string; messages: Message[]; updated: number };
type Note = { id: string; title: string; body: string; updated: number };
type Prompt = { title: string; prompt: string };
const KEY = 'nath-ai-workspace-v1';
const starters: Prompt[] = [
  {
    title: 'Explain something complex',
    prompt: 'Explain a complex topic in simple steps, with an example.',
  },
  {
    title: 'Help me write',
    prompt:
      'Help me write a clear, natural, polished piece. Ask me what it is for first.',
  },
  {
    title: 'Plan a project',
    prompt:
      'Help me turn a project idea into a practical plan with milestones.',
  },
  {
    title: 'Learn something new',
    prompt:
      'Build me a beginner-friendly learning path with practical exercises.',
  },
];
const labels = {
  English: {
    greeting: 'Good evening. What are we thinking through?',
    sub: 'A clear space for curious minds to learn, create, and get things moving.',
    placeholder: 'Message Nath AI…',
    newChat: 'New chat',
    search: 'Search',
    history: 'Your conversations',
    saved: 'Saved prompts',
    notes: 'Notes',
    workspace: 'Workspace',
    demo: 'LIVE AI',
    demoLine: 'Your thinking space, powered by live AI. Availability depends on service and usage limits.',
    suggestion: 'Start with a prompt',
    noteTitle: 'Your notes',
    noteSub: 'Keep useful thoughts close at hand.',
    addNote: 'New note',
    promptsTitle: 'Saved prompts',
    promptsSub: 'Your reusable starting points.',
    savePrompt: 'Save a prompt',
    searchPlaceholder: 'Search chats and notes…',
    emptySearch: 'Nothing found. Try another search.',
    language: 'Language',
    settings: 'Settings',
    online: 'Workspace ready',
    send: 'Send message',
    notePlaceholder: 'Write something worth keeping…',
    titlePlaceholder: 'Untitled note',
    cancel: 'Cancel',
    save: 'Save',
    local: 'Stored on this device',
    emptyNotes: 'Your notes will appear here.',
    emptyHistory: 'Your conversations will appear here.',
  },
  Yoruba: {
    greeting: 'Ẹ káalẹ́. Kí ni a fẹ́ ronú lé lórí?',
    sub: 'Ààyè tó mọ́ fún àwọn tó fẹ́ kọ́ ẹ̀kọ́, ṣẹ̀dá, àti tẹ̀ síwájú.',
    placeholder: 'Fi ìránṣẹ́ ránṣẹ́ sí Nath AI…',
    newChat: 'Ìfọ̀rọ̀wérọ̀ tuntun',
    search: 'Wá kiri',
    history: 'Àwọn ìfọ̀rọ̀wérọ̀ rẹ',
    saved: 'Àwọn ìbéèrè tí a fipamọ́',
    notes: 'Àkọsílẹ̀',
    workspace: 'Ibi iṣẹ́',
    demo: 'AI LÁàyè',
    demoLine: 'AI gidi ló ń fún Nath AI ní agbára. Lílo rẹ̀ dá lórí ààlà iṣẹ́ àti lílo rẹ.',
    suggestion: 'Bẹ̀rẹ̀ pẹ̀lú ìbéèrè',
    noteTitle: 'Àwọn àkọsílẹ̀ rẹ',
    noteSub: 'Pa àwọn èrò tó wúlò mọ́.',
    addNote: 'Àkọsílẹ̀ tuntun',
    promptsTitle: 'Àwọn ìbéèrè tí a fipamọ́',
    promptsSub: 'Àwọn ìbẹ̀rẹ̀ iṣẹ́ tí o lè tún lò.',
    savePrompt: 'Fi ìbéèrè pamọ́',
    searchPlaceholder: 'Wá ìfọ̀rọ̀wérọ̀ àti àkọsílẹ̀…',
    emptySearch: 'A kò rí ohunkóhun. Gbìyànjú ìwádìí míì.',
    language: 'Èdè',
    settings: 'Ètò',
    online: 'Ibi iṣẹ́ ti ṣetán',
    send: 'Fi ìránṣẹ́ ránṣẹ́',
    notePlaceholder: 'Kọ ohun tó yẹ kí o pa mọ́…',
    titlePlaceholder: 'Àkọsílẹ̀ láìsí àkọlé',
    cancel: 'Fagilé',
    save: 'Fipamọ́',
    local: 'A fipamọ́ sínú ẹ̀rọ yìí',
    emptyNotes: 'Àwọn àkọsílẹ̀ rẹ yóò hàn níbí.',
    emptyHistory: 'Àwọn ìfọ̀rọ̀wérọ̀ rẹ yóò hàn níbí.',
  },
};
function id() {
  return Math.random().toString(36).slice(2, 10);
}
function loadData() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      return {
        ...saved,
        chats: (saved.chats || []).filter((c: Chat) => c.id !== 'welcome' && c.id !== 'ideas'),
        notes: (saved.notes || []).filter((n: Note) => n.id !== 'note-1'),
      };
    }
  } catch {}
  return {
    chats: [],
    notes: [],
    prompts: starters.slice(0, 2),
  };
}
function App() {
  const [data, setData] = useState<any>(loadData);
  const [activeId, setActiveId] = useState('welcome');
  const [view, setView] = useState<
    'chat' | 'notes' | 'prompts' | 'search' | 'settings'
  >('chat');
  const [language, setLanguage] = useState<'English' | 'Yoruba'>(() => {
    try {
      return localStorage.getItem('nath-ai-language') === 'Yoruba'
        ? 'Yoruba'
        : 'English';
    } catch {
      return 'English';
    }
  });
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [noteEditing, setNoteEditing] = useState<Note | null>(null);
  const [promptTitle, setPromptTitle] = useState('');
  const [promptText, setPromptText] = useState('');
  const [showPromptForm, setShowPromptForm] = useState(false);
  const [toast, setToast] = useState('');
  const [sending, setSending] = useState(false);
  const t = labels[language];
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {}
  }, [data]);
  useEffect(() => {
    try {
      localStorage.setItem('nath-ai-language', language);
    } catch {}
  }, [language]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const activeChat: Chat | undefined = data.chats.find(
    (c: Chat) => c.id === activeId
  );
  const matchingChats = useMemo(
    () =>
      data.chats.filter((c: Chat) =>
        (c.title + ' ' + c.messages.map((m: Message) => m.text).join(' '))
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [data.chats, query]
  );
  const matchingNotes = useMemo(
    () =>
      data.notes.filter((n: Note) =>
        (n.title + ' ' + n.body).toLowerCase().includes(query.toLowerCase())
      ),
    [data.notes, query]
  );
  function updateChat(chatId: string, updater: (chat: Chat) => Chat) {
    setData((d: any) => ({
      ...d,
      chats: d.chats.map((c: Chat) => (c.id === chatId ? updater(c) : c)),
    }));
  }
  function newChat() {
    const chat: Chat = {
      id: id(),
      title: 'New conversation',
      updated: Date.now(),
      messages: [],
    };
    setData((d: any) => ({ ...d, chats: [chat, ...d.chats] }));
    setActiveId(chat.id);
    setView('chat');
    setInput('');
    setMobileOpen(false);
  }
  async function sendMessage(value = input) {
    const text = value.trim();
    if (!text || sending) return;
    let chatId = activeId;
    const existingChat = data.chats.find((c: Chat) => c.id === chatId);
    if (!existingChat) {
      chatId = id();
      const fresh: Chat = { id: chatId, title: text.slice(0, 42), updated: Date.now(), messages: [] };
      setData((d: any) => ({ ...d, chats: [fresh, ...d.chats] }));
      setActiveId(chatId);
    }
    const targetId = chatId;
    const previousMessages = (existingChat?.messages || []).slice(-12).map((m: Message) => ({ role: m.role, content: m.text }));
    updateChat(targetId, c => ({
      ...c,
      title: c.messages.length ? c.title : text.slice(0, 42),
      updated: Date.now(),
      messages: [...c.messages, { role: 'user', text }],
    }));
    setInput('');
    setSending(true);
    try {
      const response = await api.post('/api/chat', {
        language,
        messages: [...previousMessages, { role: 'user', content: text }],
      });
      const answer = typeof response.data?.text === 'string' && response.data.text.trim()
        ? response.data.text.trim()
        : 'I could not produce a response this time. Please try again.';
      updateChat(targetId, c => ({ ...c, updated: Date.now(), messages: [...c.messages, { role: 'assistant', text: answer }] }));
    } catch (err) {
      const status = (err as any)?.response?.status;
      const detail = (err as any)?.response?.data?.error || '';
      const unavailable = status === 429 || status === 503 || /usage limit|temporarily unavailable/i.test(String(detail));
      const message = unavailable
        ? 'Nath AI could not generate a reply right now because the AI service is temporarily unavailable or a usage limit has been reached. Your message is still in this conversation. Please try again later.'
        : 'Something interrupted the connection to Nath AI. Your message is still in this conversation. Please try again.';
      updateChat(targetId, c => ({
        ...c,
        updated: Date.now(),
        messages: [...c.messages, { role: 'assistant', text: message }],
      }));
    } finally {
      setSending(false);
    }
  }
  function deleteChat(chatId: string) {
    setData((d: any) => ({
      ...d,
      chats: d.chats.filter((c: Chat) => c.id !== chatId),
    }));
    if (activeId === chatId) setActiveId('');
  }
  function saveNote() {
    if (!noteEditing || !noteEditing.title.trim()) {
      setToast('Add a title before saving');
      return;
    }
    setData((d: any) => ({
      ...d,
      notes: [
        {
          ...noteEditing,
          title: noteEditing.title.trim(),
          updated: Date.now(),
        },
        ...d.notes.filter((n: Note) => n.id !== noteEditing.id),
      ],
    }));
    setNoteEditing(null);
    setToast('Note saved locally');
  }
  function addNote() {
    setNoteEditing({ id: id(), title: '', body: '', updated: Date.now() });
  }
  function savePrompt() {
    if (!promptTitle.trim() || !promptText.trim()) return;
    setData((d: any) => ({
      ...d,
      prompts: [
        { title: promptTitle.trim(), prompt: promptText.trim() },
        ...d.prompts,
      ],
    }));
    setPromptTitle('');
    setPromptText('');
    setShowPromptForm(false);
    setToast('Prompt saved');
  }
  function openView(next: typeof view) {
    setView(next);
    setMobileOpen(false);
    if (next === 'search') setQuery('');
  }
  function renderText(text: string) {
    return text
      .split('\n')
      .map((line, index) => (
        <p key={index}>{line || <span className="blank-line" />}</p>
      ));
  }
  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          className="mobile-scrim"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={'sidebar ' + (mobileOpen ? 'sidebar-open' : '')}>
        <div className="brand-row">
          <div className="brand-mark">
            <img src="/nath-ai-icon.svg" alt="" />
          </div>
          <div>
            <div className="brand-name">
              nath<span>ai</span>
            </div>
            <div className="brand-caption">THINK BEYOND</div>
          </div>
          <button
            className="icon-btn sidebar-close"
            aria-label="Close sidebar"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <button className="new-chat-btn" onClick={newChat}>
          <SquarePen size={17} />
          <span>{t.newChat}</span>
          <span className="shortcut">⌘ K</span>
        </button>
        <nav className="main-nav">
          <button
            className={'nav-item ' + (view === 'search' ? 'active' : '')}
            onClick={() => openView('search')}
          >
            <Search size={17} />
            {t.search}
          </button>
          <div className="nav-section-label">{t.workspace}</div>
          <button
            className={'nav-item ' + (view === 'chat' ? 'active' : '')}
            onClick={() => openView('chat')}
          >
            <MessageCircle size={17} />
            Chat
          </button>
          <button
            className={'nav-item ' + (view === 'prompts' ? 'active' : '')}
            onClick={() => openView('prompts')}
          >
            <Bookmark size={17} />
            {t.saved}
          </button>
          <button
            className={'nav-item ' + (view === 'notes' ? 'active' : '')}
            onClick={() => openView('notes')}
          >
            <FileText size={17} />
            {t.notes}
            <span className="count">{data.notes.length}</span>
          </button>
          <div className="nav-section-label history-label">
            {t.history}
            <button
              className="tiny-icon"
              aria-label="New chat"
              onClick={newChat}
            >
              <Plus size={14} />
            </button>
          </div>
          <div className="chat-list">
            {data.chats.slice(0, 12).map((c: Chat) => (
              <div
                key={c.id}
                className={
                  'chat-list-row ' +
                  (c.id === activeId && view === 'chat' ? 'selected' : '')
                }
              >
                <button
                  className="chat-link"
                  onClick={() => {
                    setActiveId(c.id);
                    openView('chat');
                  }}
                >
                  <span className="chat-dot" />
                  {c.title}
                </button>
                <button
                  className="chat-delete"
                  aria-label={'Delete ' + c.title}
                  onClick={() => deleteChat(c.id)}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
            {!data.chats.length && (
              <div className="side-empty">{t.emptyHistory}</div>
            )}
          </div>
        </nav>
        <div className="sidebar-bottom">
          <div className="storage-pill">
            <span className="status-dot" />
            {t.local}
          </div>
          <button className="profile-row" onClick={() => openView('settings')}>
            <div className="avatar">N</div>
            <div className="profile-copy">
              <strong>Prof Nath</strong>
              <span>Personal workspace</span>
            </div>
            <MoreHorizontal size={18} />
          </button>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn mobile-menu"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div className="breadcrumb">
              <span>Nath AI</span>
              <span className="crumb-slash">/</span>
              <strong>
                {view === 'chat'
                  ? activeChat?.title || t.newChat
                  : view === 'notes'
                    ? t.notes
                    : view === 'prompts'
                      ? t.saved
                      : view === 'search'
                        ? t.search
                        : t.settings}
              </strong>
            </div>
          </div>
          <div className="topbar-actions">
            <div className="mode-chip">
              <span className="mode-dot" />
              {t.demo}
            </div>
            <button
              className="language-btn"
              onClick={() =>
                setLanguage(language === 'English' ? 'Yoruba' : 'English')
              }
            >
              <Globe2 size={15} />
              <span>{language === 'English' ? 'EN' : 'YO'}</span>
              <ChevronDown size={13} />
            </button>
          </div>
        </header>
        {view === 'chat' && (
          <section className="chat-view">
            {!activeChat || activeChat.messages.length === 0 ? (
              <div className="welcome-wrap">
                <div className="hero-orb">
                  <div className="orb-core">
                    <Sparkles size={30} />
                  </div>
                  <div className="orb-ring ring-one" />
                  <div className="orb-ring ring-two" />
                  <span className="orb-star star-a">✳</span>
                  <span className="orb-star star-b">✦</span>
                </div>
                <div className="eyebrow">
                  <span className="eyebrow-line" />
                  YOUR SPACE TO THINK
                  <span className="eyebrow-line" />
                </div>
                <h1>{t.greeting}</h1>
                <p className="hero-sub">{t.sub}</p>
                <div className="demo-banner">
                  <span className="demo-banner-icon">
                    <Activity size={16} />
                  </span>
                  <div>
                    <strong>{t.demoLine}</strong>
                    <span>Secure server-side connection · No API key stored in your browser</span>
                  </div>
                  <span className="demo-label">LIVE AI</span>
                </div>
                <div className="suggestion-heading">
                  <span>{t.suggestion}</span>
                  <span className="suggestion-hint">
                    Choose a starting point
                  </span>
                </div>
                <div className="prompt-grid">
                  {starters.map(p => (
                    <button
                      key={p.title}
                      className="prompt-card"
                      onClick={() => sendMessage(p.prompt)}
                    >
                      <span className="prompt-card-icon">✦</span>
                      <span className="prompt-card-title">{p.title}</span>
                      <span className="prompt-card-arrow">↗</span>
                    </button>
                  ))}
                </div>
                <button
                  className="save-custom-prompt"
                  onClick={() => {
                    setPromptTitle('');
                    setPromptText('');
                    setShowPromptForm(true);
                  }}
                >
                  <Plus size={15} /> Save your own prompt
                </button>
              </div>
            ) : (
              <div className="conversation-wrap">
                <div className="conversation-title">
                  <span className="conversation-kicker">CONVERSATION</span>
                  <h2>{activeChat.title}</h2>
                  <p>
                    Ideas are a starting point. Keep asking better questions.
                  </p>
                </div>
                {activeChat.messages.map((m: Message, i: number) => (
                  <div key={i} className={'message-row ' + m.role}>
                    <div className={'message-avatar ' + m.role}>
                      {m.role === 'assistant' ? <Sparkles size={15} /> : 'N'}
                    </div>
                    <div className="message-content">
                      <div className="message-meta">
                        {m.role === 'assistant' ? 'Nath AI' : 'You'}
                        {m.simulated && null}
                      </div>
                      <div className="message-text">{renderText(m.text)}</div>
                      {m.role === 'assistant' && (
                        <div className="message-tools">
                          <button
                            onClick={() => {
                              navigator.clipboard?.writeText(m.text);
                              setToast('Copied to clipboard');
                            }}
                          >
                            <Copy size={13} /> Copy
                          </button>
                          <button
                            onClick={() => {
                              setPromptTitle('Saved from chat');
                              setPromptText(m.text);
                              setShowPromptForm(true);
                            }}
                          >
                            <Bookmark size={13} /> Save as prompt
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {sending && (
                  <div className="thinking-indicator" role="status" aria-live="polite">
                    <span className="thinking-orb"><Sparkles size={15} /></span>
                    <span className="thinking-copy"><strong>Nath AI is thinking</strong><small>Working through your message…</small></span>
                    <span className="thinking-dots" aria-hidden="true"><i /><i /><i /></span>
                  </div>
                )}
              </div>
            )}
            <div className="composer-zone">
              <div className="composer">
                <textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder={t.placeholder}
                  rows={1}
                  aria-label={t.placeholder}
                />
                <div className="composer-bottom">
                  <div className="composer-hint">
                    <button
                      className="composer-plus"
                      onClick={() => {
                        setPromptTitle('');
                        setPromptText(input);
                        setShowPromptForm(true);
                      }}
                    >
                      <Plus size={16} />
                    </button>
                    <span>Shift + Enter for a new line</span>
                  </div>
                  <button
                    className="send-btn"
                    aria-label={t.send}
                    disabled={!input.trim() || sending}
                    onClick={() => sendMessage()}
                  >
                    <Send size={16} />
                  </button>
                </div>
              </div>
              <div className="composer-disclaimer">
                Nath AI can make mistakes. Check important information before acting.
              </div>
            </div>
          </section>
        )}
        {view === 'notes' && (
          <section className="page-view">
            <div className="page-heading">
              <div>
                <div className="eyebrow left-eyebrow">YOUR THINKING SPACE</div>
                <h1>{t.noteTitle}</h1>
                <p>{t.noteSub}</p>
              </div>
              <button className="primary-btn" onClick={addNote}>
                <Plus size={16} />
                {t.addNote}
              </button>
            </div>
            <div className="notes-grid">
              {data.notes.map((n: Note) => (
                <article className="note-card" key={n.id}>
                  <div className="note-card-top">
                    <span className="note-icon">
                      <FileText size={17} />
                    </span>
                    <button
                      className="icon-btn"
                      aria-label={'Delete ' + n.title}
                      onClick={() => {
                        if (window.confirm('Delete this note?'))
                          setData((d: any) => ({
                            ...d,
                            notes: d.notes.filter((x: Note) => x.id !== n.id),
                          }));
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <button
                    className="note-open"
                    onClick={() => setNoteEditing(n)}
                  >
                    <h3>{n.title}</h3>
                    <p>{n.body || 'No content yet.'}</p>
                  </button>
                  <div className="note-card-footer">
                    <span>{new Date(n.updated).toLocaleDateString()}</span>
                    <button onClick={() => setNoteEditing(n)}>
                      Edit note ↗
                    </button>
                  </div>
                </article>
              ))}
              <button className="note-add-card" onClick={addNote}>
                <span>
                  <Plus size={22} />
                </span>
                <strong>{t.addNote}</strong>
                <small>Create a space for a thought</small>
              </button>
            </div>
            {!data.notes.length && (
              <div className="empty-state">
                <FileText size={26} />
                <p>{t.emptyNotes}</p>
              </div>
            )}
          </section>
        )}
        {view === 'prompts' && (
          <section className="page-view">
            <div className="page-heading">
              <div>
                <div className="eyebrow left-eyebrow">
                  REUSABLE STARTING POINTS
                </div>
                <h1>{t.promptsTitle}</h1>
                <p>{t.promptsSub}</p>
              </div>
              <button
                className="primary-btn"
                onClick={() => {
                  setPromptTitle('');
                  setPromptText('');
                  setShowPromptForm(true);
                }}
              >
                <Plus size={16} />
                {t.savePrompt}
              </button>
            </div>
            <div className="saved-prompts-list">
              {data.prompts.map((p: Prompt, i: number) => (
                <article className="saved-prompt" key={i}>
                  <div className="saved-prompt-icon">
                    <Bookmark size={17} />
                  </div>
                  <div className="saved-prompt-content">
                    <h3>{p.title}</h3>
                    <p>{p.prompt}</p>
                  </div>
                  <div className="saved-prompt-actions">
                    <button
                      className="secondary-btn"
                      onClick={() => {
                        setInput(p.prompt);
                        setActiveId('');
                        setView('chat');
                      }}
                    >
                      Use prompt ↗
                    </button>
                    <button
                      className="icon-btn"
                      aria-label="Delete prompt"
                      onClick={() =>
                        setData((d: any) => ({
                          ...d,
                          prompts: d.prompts.filter(
                            (_: Prompt, ix: number) => ix !== i
                          ),
                        }))
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {!data.prompts.length && (
              <div className="empty-state">
                <Bookmark size={26} />
                <p>No saved prompts yet. Save one to reuse it here.</p>
              </div>
            )}
          </section>
        )}
        {view === 'search' && (
          <section className="page-view search-page">
            <div className="page-heading">
              <div>
                <div className="eyebrow left-eyebrow">FIND YOUR WAY BACK</div>
                <h1>{t.search}</h1>
                <p>Search conversation titles, messages, and your notes.</p>
              </div>
            </div>
            <div className="search-box">
              <Search size={19} />
              <input
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
              />
              <kbd>ESC</kbd>
            </div>
            <div className="search-results">
              <div className="result-section-title">
                CONVERSATIONS <span>{matchingChats.length}</span>
              </div>
              {matchingChats.map((c: Chat) => (
                <button
                  key={c.id}
                  className="search-result"
                  onClick={() => {
                    setActiveId(c.id);
                    openView('chat');
                  }}
                >
                  <span className="result-icon">
                    <MessageCircle size={17} />
                  </span>
                  <span>
                    <strong>{c.title}</strong>
                    <small>
                      {c.messages[c.messages.length - 1]?.text.slice(0, 100) ||
                        'No messages yet'}
                    </small>
                  </span>
                </button>
              ))}
              <div className="result-section-title notes-result-title">
                NOTES <span>{matchingNotes.length}</span>
              </div>
              {matchingNotes.map((n: Note) => (
                <button
                  key={n.id}
                  className="search-result"
                  onClick={() => {
                    setView('notes');
                    setNoteEditing(n);
                  }}
                >
                  <span className="result-icon">
                    <FileText size={17} />
                  </span>
                  <span>
                    <strong>{n.title}</strong>
                    <small>{n.body.slice(0, 100)}</small>
                  </span>
                </button>
              ))}
              {!matchingChats.length && !matchingNotes.length && (
                <div className="empty-state">
                  <Search size={24} />
                  <p>{t.emptySearch}</p>
                </div>
              )}
            </div>
          </section>
        )}
        {view === 'settings' && (
          <section className="page-view settings-page">
            <div className="page-heading">
              <div>
                <div className="eyebrow left-eyebrow">MAKE IT YOURS</div>
                <h1>{t.settings}</h1>
                <p>Control the way your Nath AI workspace feels.</p>
              </div>
            </div>
            <div className="settings-card">
              <div className="settings-card-icon">
                <Globe2 size={19} />
              </div>
              <div className="settings-copy">
                <strong>{t.language}</strong>
                <p>Choose the language used across the workspace.</p>
              </div>
              <select
                value={language}
                onChange={e =>
                  setLanguage(e.target.value as 'English' | 'Yoruba')
                }
              >
                <option value="English">English</option>
                <option value="Yoruba">Yorùbá</option>
              </select>
            </div>
            <div className="settings-card">
              <div className="settings-card-icon">
                <Activity size={19} />
              </div>
              <div className="settings-copy">
                <strong>AI connection</strong>
                <p>
                  Live AI is connected through AppDeploy's built-in AI service. Usage counts toward your account's shared credit and fair-use limits.
                </p>
              </div>
              <span className="status-pill active-status">Connected</span>
            </div>
            <div className="settings-card">
              <div className="settings-card-icon">
                <HistoryIcon />
              </div>
              <div className="settings-copy">
                <strong>Local storage</strong>
                <p>
                  Chats, notes, and saved prompts are stored in this browser on
                  this device.
                </p>
              </div>
              <span className="status-pill active-status">Enabled</span>
            </div>
            <div className="settings-danger">
              <div>
                <strong>Reset local workspace</strong>
                <p>
                  Delete this browser's Nath AI chats, notes, and saved prompts.
                </p>
              </div>
              <button
                className="danger-btn"
                onClick={() => {
                  if (
                    window.confirm(
                      'Reset all local Nath AI data on this device?'
                    )
                  ) {
                    localStorage.removeItem(KEY);
                    setData({
                      chats: [],
                      notes: [],
                      prompts: starters.slice(0, 2),
                    });
                    setActiveId('');
                    setView('chat');
                    setToast('Local workspace reset');
                  }
                }}
              >
                Reset workspace
              </button>
            </div>
          </section>
        )}
        <footer className="app-footer">
          <span>
            <span className="footer-dot" />
            {t.online}
          </span>
          <span>
            Made for curious minds <span className="footer-spark">✦</span>
          </span>
        </footer>
      </main>
      {noteEditing && (
        <div className="modal-backdrop" onClick={() => setNoteEditing(null)}>
          <div className="note-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <span className="modal-kicker">PERSONAL NOTES</span>
                <h2>Edit your note</h2>
              </div>
              <button className="icon-btn" onClick={() => setNoteEditing(null)}>
                <X size={18} />
              </button>
            </div>
            <label>
              Title
              <input
                autoFocus
                value={noteEditing.title}
                placeholder={t.titlePlaceholder}
                onChange={e =>
                  setNoteEditing({ ...noteEditing, title: e.target.value })
                }
              />
            </label>
            <label>
              Note
              <textarea
                rows={8}
                value={noteEditing.body}
                placeholder={t.notePlaceholder}
                onChange={e =>
                  setNoteEditing({ ...noteEditing, body: e.target.value })
                }
              />
            </label>
            <div className="modal-actions">
              <button
                className="secondary-btn"
                onClick={() => setNoteEditing(null)}
              >
                {t.cancel}
              </button>
              <button className="primary-btn" onClick={saveNote}>
                <Check size={16} />
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}
      {showPromptForm && (
        <div
          className="modal-backdrop"
          onClick={() => setShowPromptForm(false)}
        >
          <div
            className="note-modal prompt-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="modal-kicker">PROMPT LIBRARY</span>
                <h2>Save a useful prompt</h2>
              </div>
              <button
                className="icon-btn"
                onClick={() => setShowPromptForm(false)}
              >
                <X size={18} />
              </button>
            </div>
            <label>
              Prompt name
              <input
                autoFocus
                value={promptTitle}
                onChange={e => setPromptTitle(e.target.value)}
                placeholder="e.g. Research assistant"
              />
            </label>
            <label>
              Prompt text
              <textarea
                rows={5}
                value={promptText}
                onChange={e => setPromptText(e.target.value)}
                placeholder="Write the prompt you want to save…"
              />
            </label>
            <div className="modal-actions">
              <button
                className="secondary-btn"
                onClick={() => setShowPromptForm(false)}
              >
                {t.cancel}
              </button>
              <button
                className="primary-btn"
                disabled={!promptTitle.trim() || !promptText.trim()}
                onClick={savePrompt}
              >
                <Bookmark size={15} /> Save prompt
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className="toast">
          <Check size={15} />
          {toast}
        </div>
      )}
    </div>
  );
}
function HistoryIcon() {
  return <Activity size={19} />;
}
export default App;
