'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CATEGORY_LABELS, tagClass } from '@/lib/stories';
import { useToast } from './ToastProvider';

const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS);

function categoryKeyFor(story) {
  if (!story) return 'music';
  const match = CATEGORY_OPTIONS.find(([, label]) => label.toLowerCase() === String(story.category || '').toLowerCase());
  return match ? match[0] : 'music';
}

export default function AdminDashboard({ session, articles, editingArticle = null }) {
  const router = useRouter();
  const { showToast } = useToast();
  const isAdmin = session.role === 'admin';
  const isEditing = Boolean(editingArticle);

  const [upgrading, setUpgrading] = useState(false);
  const [title, setTitle] = useState(editingArticle?.title || '');
  const [category, setCategory] = useState(categoryKeyFor(editingArticle));
  const [excerpt, setExcerpt] = useState(editingArticle?.excerpt || '');
  const [body, setBody] = useState(editingArticle ? editingArticle.body.join('\n\n') : '');
  const [image, setImage] = useState(editingArticle?.image || '');
  const [imageName, setImageName] = useState('');
  const [textFileName, setTextFileName] = useState('');
  const [error, setError] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [saved, setSaved] = useState(null);

  async function becomeAdmin() {
    setUpgrading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/upgrade', { method: 'POST' });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error || 'Could not upgrade this account.');
        setUpgrading(false);
        return;
      }

      showToast('You are now an admin. You can manage every story and see all users.');
      setUpgrading(false);
      router.refresh();
    } catch {
      setError('Could not upgrade this account. Try again.');
      setUpgrading(false);
    }
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    router.push('/login');
    router.refresh();
  }

  function onImageFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Choose an image file such as a PNG, JPG or WebP.');
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setError('That image is larger than 3 MB. Pick a smaller file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImage(String(reader.result || ''));
      setImageName(file.name);
      setError('');
    };
    reader.onerror = () => setError('Could not read that image file.');
    reader.readAsDataURL(file);
  }

  function onTextFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError('That text file is larger than 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setBody(String(reader.result || ''));
      setTextFileName(file.name);
      setError('');
    };
    reader.onerror = () => setError('Could not read that text file.');
    reader.readAsText(file);
  }

  async function publish(event) {
    event.preventDefault();
    setError('');
    setPublishing(true);

    const endpoint = isEditing ? '/api/articles/' + encodeURIComponent(editingArticle.id) : '/api/articles';
    const method = isEditing ? 'PATCH' : 'POST';

    try {
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, category, excerpt, body, image })
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error || (isEditing ? 'Could not update that article.' : 'Could not upload that article.'));
        setPublishing(false);
        return;
      }

      setSaved(data.article);
      setPublishing(false);
      showToast(isEditing ? 'Article updated on Vibe Buzz.' : 'Article published to Vibe Buzz.');
      router.refresh();

      if (!isEditing) {
        setTitle('');
        setCategory('music');
        setExcerpt('');
        setBody('');
        setImage('');
        setImageName('');
        setTextFileName('');
      }
    } catch {
      setError(isEditing ? 'Could not update that article. Try again.' : 'Could not upload that article. Try again.');
      setPublishing(false);
    }
  }

  function writeAnother() {
    setSaved(null);
    setError('');
  }

  return (
    <div className="admin-shell">
      <div className="admin-head">
        <div>
          <p className="eyebrow">VIBE BUZZ STUDIO</p>
          <h1>{isAdmin ? 'Admin studio' : 'Your studio'}</h1>
          <p className="tagline">Signed in as {session.email}</p>
        </div>
        <div className="admin-actions">
          {isAdmin ? <Link className="admin-ghost" href="/admin/users">Users</Link> : null}
          <span className={'role-badge role-' + session.role}>{isAdmin ? 'Admin' : 'Reader'}</span>
          <button type="button" className="admin-ghost" onClick={logout}>Log out</button>
        </div>
      </div>

      <section className="admin-card" id="editor">
        <div className="admin-card-head">
          <div>
            <p className="eyebrow">{isEditing ? 'UPDATE THE STORY' : 'UPLOAD A STORY'}</p>
            <h2>{isEditing ? 'Edit article' : 'Upload an article'}</h2>
          </div>
          <span className="admin-note">Readers and admins can upload. Files are read in the browser.</span>
        </div>

        {isEditing ? (
          <div className="admin-edit-banner">
            <span>Editing <strong>{editingArticle.title}</strong></span>
            <Link href={'/story/' + encodeURIComponent(editingArticle.id)}>View live story →</Link>
          </div>
        ) : null}

        <form className="admin-form" onSubmit={publish}>
          <div className="admin-grid-2">
            <label className="admin-field">
              <span>Headline</span>
              <input
                value={title}
                onChange={event => setTitle(event.target.value)}
                placeholder="Give the story a headline"
                required
              />
            </label>

            <label className="admin-field">
              <span>Category</span>
              <select value={category} onChange={event => setCategory(event.target.value)}>
                {CATEGORY_OPTIONS.map(([key, label]) => (
                  <option value={key} key={key}>{label}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="admin-field">
            <span>Short excerpt</span>
            <textarea
              rows={2}
              value={excerpt}
              onChange={event => setExcerpt(event.target.value)}
              placeholder="One or two lines that sell the story. Leave blank to use the opening paragraph."
            />
          </label>

          <div className="admin-grid-2">
            <label className="admin-field">
              <span>Cover image from your files</span>
              <input type="file" accept="image/*" onChange={onImageFile} />
              <small>PNG, JPG or WebP up to 3 MB. Optional — a category image is used if you skip it.</small>
              {imageName ? <small className="admin-file-name">Selected: {imageName}</small> : null}
            </label>

            <div className="admin-upload-preview">
              {image ? (
                <>
                  <img src={image} alt="Selected cover preview" />
                  <button type="button" className="admin-ghost" onClick={() => { setImage(''); setImageName(''); }}>
                    Remove image
                  </button>
                </>
              ) : (
                <p>No image selected yet. Your story will still publish with a matching category image.</p>
              )}
            </div>
          </div>

          <label className="admin-field">
            <span>Article text</span>
            <textarea
              rows={10}
              value={body}
              onChange={event => setBody(event.target.value)}
              placeholder="Write the article here, or import a .txt or .md file below."
              required
            />
          </label>

          <div className="admin-file-row">
            <label className="admin-file-btn">
              Import from a text file
              <input type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" onChange={onTextFile} hidden />
            </label>
            <span>{textFileName ? 'Loaded: ' + textFileName : 'Optional: bring a draft in from your computer.'}</span>
          </div>

          {error ? <p className="auth-error" role="alert">{error}</p> : null}

          {saved ? (
            <div className="admin-success">
              <p>
                {isEditing ? 'Saved!' : 'Published!'}{' '}
                <Link href={'/story/' + encodeURIComponent(saved.id)}>View the story →</Link>
              </p>
              {!isEditing ? (
                <button type="button" className="admin-ghost" onClick={writeAnother}>Write another</button>
              ) : null}
            </div>
          ) : null}

          <div className="admin-submit-row">
            <button className="admin-primary" type="submit" disabled={publishing}>
              {publishing ? (isEditing ? 'Saving…' : 'Publishing…') : (isEditing ? 'Save changes' : 'Upload & publish')}
            </button>
            {isEditing ? (
              <Link className="admin-ghost" href={'/story/' + encodeURIComponent(editingArticle.id)}>Cancel</Link>
            ) : null}
          </div>
        </form>
      </section>

      {!isAdmin ? (
        <section className="admin-card admin-upgrade">
          <p className="eyebrow">WANT MORE CONTROL?</p>
          <h2>Become an admin</h2>
          <p>
            You can already upload stories and manage the ones you published. Admins can edit or delete
            every story and open the users list.
          </p>
          <button type="button" className="admin-primary" onClick={becomeAdmin} disabled={upgrading}>
            {upgrading ? 'Upgrading…' : 'Become an admin'}
          </button>
          <p className="admin-note">Demo mode: the signed-in reader becomes an admin immediately. No approval or waiting.</p>
        </section>
      ) : null}

      <section className="admin-card">
        <div className="admin-card-head">
          <div>
            <p className="eyebrow">{isAdmin ? 'PUBLISHED STORIES' : 'YOUR STORIES'}</p>
            <h2>{isAdmin ? 'Stories you can manage' : 'Stories you uploaded'}</h2>
          </div>
          <Link className="text-link" href="/stories">All stories →</Link>
        </div>

        {articles.length ? (
          <div className="admin-published">
            {articles.map(article => (
              <div className="admin-story" key={article.id}>
                <Link className="admin-story-link" href={'/story/' + encodeURIComponent(article.id)}>
                  <img src={article.image} alt="" loading="lazy" />
                  <div>
                    <span className={'tag ' + tagClass(article.category)}>{article.category}</span>
                    <h3>{article.title}</h3>
                    <p>{article.date} · {article.readTime}{article.author ? ' · By ' + article.author : ''}</p>
                  </div>
                </Link>
                <Link className="admin-story-edit" href={'/admin?edit=' + encodeURIComponent(article.id)}>
                  Edit
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p className="admin-empty">
            {isAdmin ? 'No custom stories published yet.' : 'Nothing uploaded from your account yet.'}
          </p>
        )}
      </section>
    </div>
  );
}
