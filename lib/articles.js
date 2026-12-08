import { promises as fs } from 'fs';
import path from 'path';
import {
  BUILT_IN_STORIES,
  CATEGORY_IMAGES,
  CATEGORY_LABELS,
  readTimeFor,
  slugify
} from './stories';

const DATA_DIR = path.join(process.cwd(), 'data');
const ARTICLES_FILE = path.join(DATA_DIR, 'articles.json');
const OVERRIDES_FILE = path.join(DATA_DIR, 'overrides.json');
const DELETED_FILE = path.join(DATA_DIR, 'deleted.json');

async function ensureFile(file) {
  try {
    await fs.access(file);
  } catch {
    await fs.writeFile(file, '[]', 'utf8');
  }
}

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await Promise.all([
    ensureFile(ARTICLES_FILE),
    ensureFile(OVERRIDES_FILE),
    ensureFile(DELETED_FILE)
  ]);
}

async function readArray(file) {
  try {
    const raw = await fs.readFile(file, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeArray(file, items) {
  await ensureStore();
  await fs.writeFile(file, JSON.stringify(items, null, 2), 'utf8');
}

export function getCustomStories() {
  return readArray(ARTICLES_FILE);
}

export function getOverrides() {
  return readArray(OVERRIDES_FILE);
}

export function getDeletedIds() {
  return readArray(DELETED_FILE);
}

async function writeCustomStories(stories) {
  await writeArray(ARTICLES_FILE, stories);
}

async function writeOverrides(stories) {
  await writeArray(OVERRIDES_FILE, stories);
}

export async function getAllStories() {
  const [custom, overrides, deleted] = await Promise.all([
    getCustomStories(),
    getOverrides(),
    getDeletedIds()
  ]);

  const deletedSet = new Set(deleted.map(String));
  const overrideMap = new Map(overrides.map(story => [story.id, story]));

  const builtIns = BUILT_IN_STORIES
    .filter(story => !deletedSet.has(story.id))
    .map(story => overrideMap.get(story.id) || story);

  const customVisible = custom.filter(story => !deletedSet.has(story.id));

  return [...customVisible, ...builtIns];
}

export async function getStoryById(id) {
  const stories = await getAllStories();
  return stories.find(story => story.id === id) || null;
}

export async function getStoriesByAuthor(email) {
  const target = String(email || '').toLowerCase();
  if (!target) return [];

  const stories = await getAllStories();
  return stories.filter(story => String(story.authorEmail || '').toLowerCase() === target);
}

function splitParagraphs(bodyText) {
  const text = String(bodyText || '').trim();
  if (!text) return [];

  const blocks = text
    .split(/\r?\n\s*\r?\n/)
    .map(block => block.trim())
    .filter(Boolean);

  if (blocks.length > 1) return blocks;

  return text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
}

function cleanImage(image, categoryKey) {
  if (typeof image === 'string' && (image.startsWith('data:image/') || /^https?:\/\//i.test(image))) {
    return image;
  }
  return CATEGORY_IMAGES[categoryKey] || CATEGORY_IMAGES.culture;
}

function buildStoryFields({ title, category, excerpt, body, image }) {
  const cleanTitle = String(title || '').trim();
  const bodyText = String(body || '').trim();
  const requestedCategory = String(category || '').toLowerCase();
  const categoryKey = CATEGORY_LABELS[requestedCategory] ? requestedCategory : 'culture';
  const paragraphs = splitParagraphs(bodyText);

  if (!cleanTitle) throw new Error('Add a headline for your article.');
  if (!paragraphs.length) throw new Error('Add some article text or import a text file.');
  if (String(image || '').startsWith('data:image/') && String(image).length > 6_000_000) {
    throw new Error('That image is too large. Choose one under 3 MB.');
  }

  const firstParagraph = paragraphs[0];
  const cleanExcerpt = String(excerpt || '').trim() || (firstParagraph.length > 170 ? firstParagraph.slice(0, 167).trimEnd() + '…' : firstParagraph);

  return {
    category: CATEGORY_LABELS[categoryKey],
    title: cleanTitle,
    excerpt: cleanExcerpt,
    image: cleanImage(image, categoryKey),
    readTime: readTimeFor(paragraphs.join(' ')),
    body: paragraphs
  };
}

export async function createStory({ title, category, excerpt, body, image, author, authorEmail }) {
  const fields = buildStoryFields({ title, category, excerpt, body, image });
  const allStories = await getAllStories();
  const baseId = slugify(fields.title) || 'vibe-story';
  let id = baseId;
  let suffix = 2;

  while (allStories.some(story => story.id === id)) {
    id = baseId + '-' + suffix;
    suffix += 1;
  }

  const story = {
    id,
    ...fields,
    date: 'Just now',
    custom: true,
    author: author || 'Vibe Buzz contributor',
    authorEmail: authorEmail || null,
    publishedAt: new Date().toISOString()
  };

  const customStories = await getCustomStories();
  customStories.unshift(story);
  await writeCustomStories(customStories);

  return story;
}

export async function updateStory(id, { title, category, excerpt, body, image, author, authorEmail }) {
  const existing = await getStoryById(id);

  if (!existing) {
    const error = new Error('That story no longer exists.');
    error.status = 404;
    throw error;
  }

  const fields = buildStoryFields({ title, category, excerpt, body, image });
  const timestamp = new Date().toISOString();
  const customStories = await getCustomStories();
  const customIndex = customStories.findIndex(story => story.id === id);

  if (customIndex >= 0) {
    const updated = {
      ...customStories[customIndex],
      ...fields,
      date: 'Updated just now',
      updatedAt: timestamp,
      lastEditedBy: author || null
    };

    customStories[customIndex] = updated;
    await writeCustomStories(customStories);
    return updated;
  }

  const overrides = await getOverrides();
  const overrideIndex = overrides.findIndex(story => story.id === id);
  const base = overrideIndex >= 0 ? overrides[overrideIndex] : existing;

  const updated = {
    ...base,
    ...fields,
    id,
    custom: Boolean(base.custom),
    author: base.author || author || 'Vibe Buzz editors',
    authorEmail: base.authorEmail || authorEmail || null,
    edited: true,
    date: 'Updated just now',
    updatedAt: timestamp,
    lastEditedBy: author || null
  };

  if (overrideIndex >= 0) overrides[overrideIndex] = updated;
  else overrides.unshift(updated);

  await writeOverrides(overrides);
  return updated;
}

export async function deleteStory(id) {
  const existing = await getStoryById(id);
  if (!existing) return false;

  const customStories = await getCustomStories();
  const nextCustom = customStories.filter(story => story.id !== id);
  if (nextCustom.length !== customStories.length) {
    await writeCustomStories(nextCustom);
  }

  const overrides = await getOverrides();
  const nextOverrides = overrides.filter(story => story.id !== id);
  if (nextOverrides.length !== overrides.length) {
    await writeOverrides(nextOverrides);
  }

  if (BUILT_IN_STORIES.some(story => story.id === id)) {
    const deleted = await getDeletedIds();
    if (!deleted.includes(id)) {
      deleted.push(id);
      await writeArray(DELETED_FILE, deleted);
    }
  }

  return true;
}
