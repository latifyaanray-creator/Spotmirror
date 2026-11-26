// Theme & Wallpaper State
let currentThemeId = localStorage.getItem('sm_mob_theme') || 'albedo';
let currentWallpaperId = localStorage.getItem('sm_mob_wp') || 'obsidian';
let cardOpacity = parseFloat(localStorage.getItem('sm_mob_opacity')) || 0.82;

// Hybrid Audio Engine (HTML5 + Web Audio Procedural R&B/Synth Fallback)
const audio = new Audio();
audio.crossOrigin = 'anonymous';
let audioCtx = null;
let synthInterval = null;
let synthProgressInterval = null;
let usingSynthFallback = false;
let synthCurrentSec = 0;

// =====================================================================
// 2. STATE & PERSISTENCE
// =====================================================================
let activeTab = 'home';
let homeFilter = 'All';
let libraryFilter = 'All'; // 'All' | 'Friends' | 'Mine'
let activePlaylistId = null; // when viewing a specific playlist inside Home/Library
let playlistDetailTab = 'tracks'; // 'tracks' | 'comments'
let selectedCommentTrackTag = ''; // optional track ID tagged in a new playlist comment
let activeProfileFriendId = null; // when viewing a Friend's Profile & Playlists modal/view
let currentTrack = TRACKS[0];
let queue = [...TRACKS];
let likedIds = JSON.parse(localStorage.getItem('sm_mob_liked')) || ['tr1', 'tr2', 'tr3'];
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;
let currentNowPlayingSubStage = 'art'; // 'art' | 'lyrics' | 'queue'

// Mutual Follow State ('mutual' | 'follows_you' | 'none')
let friendFollowStates = JSON.parse(localStorage.getItem('sm_mob_follows')) || {
    'fr-kev': 'mutual',
    'fr-nia': 'mutual',
    'fr-zuri': 'follows_you',
    'fr-tariq': 'follows_you'
};

// Playlist Comments State
let playlistComments = JSON.parse(localStorage.getItem('sm_mob_pl_comments')) || INITIAL_PLAYLIST_COMMENTS;

// Theme & Wallpaper Presets
const THEME_PRESETS = [
    { id: 'albedo', name: 'Albedo Crimson', color: '#FF1E27', hover: '#ff3b43', glow: 'rgba(255, 30, 39, 0.45)' },
    { id: 'apple', name: 'Apple Music Rose', color: '#FA243C', hover: '#ff475b', glow: 'rgba(250, 36, 60, 0.45)' },
    { id: 'spotify', name: 'Spotify Green', color: '#1ED760', hover: '#3be477', glow: 'rgba(30, 215, 96, 0.45)' },
    { id: 'violet', name: 'Cyber Violet', color: '#A855F7', hover: '#c084fc', glow: 'rgba(168, 85, 247, 0.45)' },
    { id: 'cyan', name: 'Electric Cyan', color: '#06B6D4', hover: '#22d3ee', glow: 'rgba(6, 182, 212, 0.45)' },
    { id: 'mono', name: 'Photocopy Mono', color: '#FFFFFF', hover: '#e4e4e7', glow: 'rgba(255, 255, 255, 0.35)' }
];

const WALLPAPER_PRESETS = [
    { id: 'obsidian', name: 'Albedo Obsidian Glow', css: 'radial-gradient(circle at 50% 0%, rgba(255, 30, 39, 0.24), rgba(0, 0, 0, 0.96) 65%)' },
    { id: 'nairobi', name: 'Nairobi Nightline', url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=700&auto=format&fit=crop&q=80' },
    { id: 'nebula', name: 'Crimson Nebula', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=700&auto=format&fit=crop&q=80' },
    { id: 'vinyl', name: 'Studio Analog', url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=700&auto=format&fit=crop&q=80' }
];

// Chat & Live Jam State
let selectedFriendId = 'fr-kev';
let activeJamFriendId = null;
let chatThreads = JSON.parse(localStorage.getItem('sm_mob_chats')) || {
    'fr-kev': [
        { from: 'them', trackId: 'tr1', text: 'Mary J. Blige on "Take Me as I Am" hits different in this Albedo mobile dark UI 🔥', time: '9:38' },
        { from: 'me', text: 'Facts! Follow back Zuri too so we can comment on her playlist.', time: '9:39' }
    ],
    'fr-nia': [
        { from: 'them', trackId: 'tr3', text: 'Check out the comments on my Nairobi 254 Heat playlist!', time: 'Yesterday' }
    ],
    'fr-zuri': [
        { from: 'them', trackId: 'tr6', text: 'Hey! Follow me back to unlock my Kilimani Golden Hour mix 🔒✨', time: '1h ago' }
    ],
    'fr-tariq': [
        { from: 'them', trackId: 'tr5', text: 'Shipping the mobile Dynamic Island build right now.', time: '2d ago' }
    ]
};

// Dynamic Island & Frame State
let islandState = 'playing'; // 'playing' | 'expanded' | 'toast'
let islandToastTimer = null;
let isFullMobileFrame = false;
let isAndroidShadeOpen = false;

// Unified Platform Prototype State ('web' | 'mobile' | 'android')
// ---------------------------------------------------------------------
// App mode vs Demo mode
//   Normal visitors: the layout follows the device automatically
//     phone  (< 768px) → phone app UI (Android styling on Android, iOS otherwise)
//     tablet / laptop  → web layout
//   ?demo in the URL: shows the prototype toolbar (platform switcher, device
//     frames, Co-Edit board, simulate activity) for pitching / reviews.
// ---------------------------------------------------------------------
const IS_DEMO = new URLSearchParams(location.search).has('demo');

function detectPlatform() {
    if (window.innerWidth >= 768) return 'web';
    return /Android/i.test(navigator.userAgent) ? 'android' : 'mobile';
}

let platformMode = IS_DEMO
    ? (localStorage.getItem('sm_proto_platform') || detectPlatform())
    : detectPlatform();
let webRightTab = 'chat'; // 'chat' | 'now' | 'lyrics' | 'queue'
let webSearchQuery = '';

// Load user-created custom playlists if saved
const savedCustomPlaylists = JSON.parse(localStorage.getItem('sm_custom_playlists') || '[]');
savedCustomPlaylists.forEach(cp => {
    if (!PLAYLISTS.some(p => p.id === cp.id)) PLAYLISTS.push(cp);
});

// Collaborative Reviewer Views & Amendments State
let activeFeedbackTab = 'views'; // 'views' | 'editor' | 'export'
let reviewerFeedbackList = JSON.parse(localStorage.getItem('sm_proto_feedback')) || [
    {
        id: 'fb-1',
        author: 'Kevin (Product Lead)',
        platform: 'iOS + Dynamic Island',
        category: 'UI / UX Praise',
        text: 'The inverted Crimson Albedo logo + Dynamic Island spring expansion when Mary J. Blige plays feels super native.',
        votes: 14,
        status: 'Approved',
        time: '2h ago'
    },
    {
        id: 'fb-2',
        author: 'Nia (Mobile Designer)',
        platform: 'Android 15',
        category: 'Feature Amendment',
        text: 'Love the Android 15 pull-down notification shade! Before backend work starts, let’s make sure mutual-follow status syncs via WebSockets.',
        votes: 9,
        status: 'In Review',
        time: '1h ago'
    },
    {
        id: 'fb-3',
        author: 'Tariq (Frontend Dev)',
        platform: 'Web Desktop',
        category: 'Social / Chat',
        text: 'Being able to tag a specific song inside a friend’s playlist comment is a killer differentiator over standard Spotify.',
        votes: 19,
        status: 'Approved',
        time: '35m ago'
    },
    {
        id: 'fb-4',
        author: 'Zuri (Beta Tester)',
        platform: 'All Platforms',
        category: 'Theme Studio',
        text: 'Can we add a custom font or equalizer preset selector in the Albedo Studio tab next?',
        votes: 6,
        status: 'Open Idea',
        time: 'Just now'
    }
];
