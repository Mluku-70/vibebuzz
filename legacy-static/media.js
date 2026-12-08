/* Shared media data for the Watch & See section and media pages. */
const mediaItems = [
  {
    id: 'inside-the-night-crowd',
    type: 'video',
    title: 'Inside the night: the crowd that never stopped moving',
    category: 'Videos',
    duration: '0:38',
    views: 32400,
    published: '2 hours ago',
    thumb: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=80',
    src: 'https://assets.mixkit.co/videos/4344/4344-1080.mp4',
    description: 'A minute inside the loudest room in town — lights, bass and a crowd that knows every word.'
  },
  {
    id: 'front-row-energy',
    type: 'video',
    title: 'Front row energy: the moment the whole crowd jumped',
    category: 'Videos',
    duration: '0:31',
    views: 21800,
    published: '5 hours ago',
    thumb: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1400&q=80',
    src: 'https://assets.mixkit.co/videos/14116/14116-720.mp4',
    description: 'The split second the front row took over the chorus. Turn the volume up.'
  },
  {
    id: 'opening-night-reaction',
    type: 'video',
    title: 'Opening night: the cinema reaction you could hear outside',
    category: 'Videos',
    duration: '0:44',
    views: 14200,
    published: 'Yesterday',
    thumb: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1400&q=80',
    src: 'https://assets.mixkit.co/videos/49326/49326-720.mp4',
    description: 'A packed opening-night screening, and the reaction that started before the credits.'
  },
  {
    id: 'backstage-moments',
    type: 'photo',
    title: 'Backstage moments: before the lights hit',
    category: 'Photos',
    count: 6,
    views: 28900,
    published: '3 hours ago',
    cover: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=80',
    photos: [
      { url: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=80', caption: 'Soundcheck glow' },
      { url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80', caption: 'Hands on the decks' },
      { url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1400&q=80', caption: 'Crowd waiting for the drop' },
      { url: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1400&q=80', caption: 'Festival energy' },
      { url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1400&q=80', caption: 'Mic check' },
      { url: 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1400&q=80', caption: 'Lights up' }
    ],
    description: 'The quiet moments before the show: soundcheck, warmups, and last-minute prep.'
  },
  {
    id: 'red-carpet-snaps',
    type: 'photo',
    title: 'Red carpet snaps: the best looks of the night',
    category: 'Photos',
    count: 6,
    views: 24600,
    published: '6 hours ago',
    cover: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1400&q=80',
    photos: [
      { url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1400&q=80', caption: 'Statement suit' },
      { url: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1400&q=80', caption: 'All eyes on the details' },
      { url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=80', caption: 'Bold and bright' },
      { url: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1400&q=80', caption: 'The walk' },
      { url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=80', caption: 'Camera ready' },
      { url: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=80', caption: 'After the flash' }
    ],
    description: 'A gallery of standout looks, big entrances, and camera-ready fits.'
  },
  {
    id: 'festival-frames',
    type: 'photo',
    title: 'Festival frames: three days in full colour',
    category: 'Photos',
    count: 6,
    views: 19300,
    published: 'Yesterday',
    cover: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1400&q=80',
    photos: [
      { url: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1400&q=80', caption: 'Golden hour crowd' },
      { url: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1400&q=80', caption: 'After-dark lights' },
      { url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1400&q=80', caption: 'Hands in the air' },
      { url: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=80', caption: 'Main stage' },
      { url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80', caption: 'Front row' },
      { url: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1400&q=80', caption: 'Last song' }
    ],
    description: 'Three days of colour, sound and sunshine, captured frame by frame.'
  }
];

function findMedia(id) {
  return mediaItems.find((item) => item.id === id) || null;
}

function formatMediaViews(views) {
  if (views >= 1000) {
    const value = (views / 1000).toFixed(1).replace('.0', '');
    return value + 'k';
  }
  return String(views);
}

window.VIBE_MEDIA = mediaItems;
window.findMedia = findMedia;
window.formatMediaViews = formatMediaViews;
