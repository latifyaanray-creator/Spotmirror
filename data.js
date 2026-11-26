// =====================================================================
// 1. CATALOG, TIME-SYNCED LYRICS, THEMES, WALLPAPERS & FRIENDS
// =====================================================================
const TRACKS = [
    {
        id: 'tr1',
        title: 'Take Me as I Am',
        artist: 'Mary J. Blige',
        album: 'The Breakthrough',
        duration: '3:57',
        durationSec: 237,
        bpm: 92,
        cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80',
        streamUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        lyrics: [
            { t: 0, text: "♪ Warm R&B Piano & Albedo Soul Intro ♪" },
            { t: 12, text: "Woke up this morning, looking in the mirror" },
            { t: 24, text: "Every scar and every shadow made my vision clearer" },
            { t: 38, text: "I don't need validation from a world in disguise" },
            { t: 52, text: "Take me as I am, or watch me rise" },
            { t: 70, text: "Through the late night fire, through the heavy rain" },
            { t: 92, text: "Turned the photocopy black into crimson flame" },
            { t: 120, text: "No more hiding who I came here to be" },
            { t: 155, text: "Take me as I am — unapologetically free ♪" }
        ]
    },
    {
        id: 'tr2',
        title: 'Be Without You (Albedo Mix)',
        artist: 'Mary J. Blige',
        album: 'The Breakthrough',
        duration: '4:06',
        durationSec: 246,
        bpm: 76,
        cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80',
        streamUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        lyrics: [
            { t: 0, text: "♪ Classic 2000s R&B Percussion & Keys ♪" },
            { t: 15, text: "We've been through the storm and the static noise" },
            { t: 32, text: "Every real connection is a conscious choice" },
            { t: 55, text: "Nothing in this city hits the way we do" },
            { t: 85, text: "I refuse to be without you in the Albedo night ♪" }
        ]
    },
    {
        id: 'tr3',
        title: 'Nairobi Westlands Drift',
        artist: 'Kayvo & The 254 Collective',
        album: 'Afterhours in Kilimani',
        duration: '3:24',
        durationSec: 204,
        bpm: 114,
        cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80',
        streamUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
        lyrics: [
            { t: 0, text: "♪ Afro-Tech Sub Bass & Percussive Shakers ♪" },
            { t: 14, text: "Expressway lights reflecting on the windshield glass" },
            { t: 30, text: "254 frequencies moving way too fast" },
            { t: 54, text: "From Westlands rooftops to the morning glow" },
            { t: 82, text: "Spotmirror locked inside the Dynamic Island flow ♪" }
        ]
    },
    {
        id: 'tr4',
        title: 'Crimson Photocopy',
        artist: 'The Weeknd & Gesaffelstein',
        album: 'Nocturnal Mirror',
        duration: '3:42',
        durationSec: 222,
        bpm: 108,
        cover: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80',
        streamUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
        lyrics: [
            { t: 0, text: "♪ Dark Analog French Electro Synth ♪" },
            { t: 18, text: "Inverted neon bleeding through the obsidian frame" },
            { t: 40, text: "Everything looks different when you flip the game" },
            { t: 75, text: "Crimson photocopy burning on the screen ♪" }
        ]
    },
    {
        id: 'tr5',
        title: 'Zero Latency Vibe Coding',
        artist: 'Lo-Fi Architecture',
        album: 'Compiler Dreams',
        duration: '2:54',
        durationSec: 174,
        bpm: 86,
        cover: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=500&auto=format&fit=crop&q=80',
        streamUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
        lyrics: [
            { t: 0, text: "♪ Warm Vinyl Crackle & Rhodes Chords ♪" },
            { t: 16, text: "Terminal open at 2 AM, shipping pure flow" },
            { t: 42, text: "No bugs in the state, watch the interface glow" },
            { t: 70, text: "Vibe coding Spotmirror from scratch ♪" }
        ]
    },
    {
        id: 'tr6',
        title: 'We Ride (I See the Future)',
        artist: 'Mary J. Blige',
        album: 'Reflections',
        duration: '3:59',
        durationSec: 239,
        bpm: 88,
        cover: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80',
        streamUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
        lyrics: [
            { t: 0, text: "♪ Soulful R&B Groove ♪" },
            { t: 20, text: "Top down cruising with the future in sight" },
            { t: 45, text: "Every melody hits in high-contrast light ♪" }
        ]
    }
];

const PLAYLISTS = [
    { id: 'pl-liked', name: 'Liked Songs', subtitle: 'Pinned • Albedo Vault', cover: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&auto=format&fit=crop&q=80', trackIds: ['tr1', 'tr2', 'tr3', 'tr4'], ownerId: 'me', followers: 12 },
    { id: 'pl-mjb', name: 'Mary J. Blige Essentials', subtitle: 'Take Me as I Am & Classics', cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&auto=format&fit=crop&q=80', trackIds: ['tr1', 'tr2', 'tr6'], ownerId: 'fr-kev', followers: 184, desc: 'Pure 2000s R&B soul for late night drives through Nairobi.' },
    { id: 'pl-254', name: 'Nairobi 254 Heat', subtitle: 'Westlands & Afro-Fusion', cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80', trackIds: ['tr3', 'tr4', 'tr1'], ownerId: 'fr-nia', followers: 312, desc: 'Afro-Tech & Kilimani rooftop rotations.' },
    { id: 'pl-vibe', name: 'Vibe Coding Flow', subtitle: 'Deep Focus Synth & Lo-Fi', cover: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&auto=format&fit=crop&q=80', trackIds: ['tr5', 'tr4', 'tr3'], ownerId: 'fr-tariq', followers: 97, desc: 'Zero-latency beats for shipping dark-mode apps at 2 AM.' },
    { id: 'pl-zuri-sunset', name: 'Kilimani Golden Hour', subtitle: 'Zuri’s Mutual-Only Mix', cover: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80', trackIds: ['tr6', 'tr1', 'tr3', 'tr2'], ownerId: 'fr-zuri', followers: 245, desc: 'Unlocked only for mutual friends! Drop your favorite track in the comments.' },
    { id: 'pl-night', name: 'Afterhours Drive', subtitle: 'Crimson Synthwave', cover: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80', trackIds: ['tr4', 'tr3', 'tr5'], ownerId: 'fr-kev', followers: 142, desc: 'High-contrast synthwave & inverted basslines.' },
    { id: 'pl-soul', name: '90s & 00s R&B Gold', subtitle: 'Timeless Vocal Anthems', cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&auto=format&fit=crop&q=80', trackIds: ['tr1', 'tr2', 'tr6'], ownerId: 'me', followers: 64 }
];

const FRIENDS = [
    {
        id: 'fr-kev',
        name: 'Kev_254',
        handle: '@kev_nairobi',
        bio: 'R&B purist & nocturnal crate digger. Westlands, NBO 🇰🇪',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        trackId: 'tr1',
        activity: 'Spinning Take Me as I Am • Mary J. Blige',
        defaultFollowState: 'mutual'
    },
    {
        id: 'fr-nia',
        name: 'Nia Albedo',
        handle: '@nia_vibes',
        bio: 'Curating 254 Afro-Tech & late-night rooftop mixes ✨',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
        trackId: 'tr3',
        activity: 'Jamming to Nairobi Westlands Drift',
        defaultFollowState: 'mutual'
    },
    {
        id: 'fr-zuri',
        name: 'Zuri_NBO',
        handle: '@zuri_sound',
        bio: 'Follow back to unlock my Kilimani Golden Hour R&B vault 🔒🔥',
        avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&auto=format&fit=crop&q=80',
        trackId: 'tr6',
        activity: 'Listening to We Ride (I See the Future)',
        defaultFollowState: 'follows_you'
    },
    {
        id: 'fr-tariq',
        name: 'Tariq_Dev',
        handle: '@tariq_codes',
        bio: 'Full-stack vibe coder. Synthwave & Rhodes chords.',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
        trackId: 'tr5',
        activity: 'Vibe Coding • Zero Latency Flow',
        defaultFollowState: 'follows_you'
    }
];

const INITIAL_PLAYLIST_COMMENTS = {
    'pl-mjb': [
        { id: 'c1', authorId: 'fr-kev', text: 'Mary J. Blige on "Take Me as I Am" still gives chills every single time 🔥', trackId: 'tr1', time: '2h ago', likes: 14, likedByMe: true },
        { id: 'c2', authorId: 'fr-nia', text: 'The transition from Track 1 into Be Without You is unmatched!', trackId: 'tr2', time: '45m ago', likes: 9, likedByMe: false }
    ],
    'pl-254': [
        { id: 'c3', authorId: 'fr-nia', text: 'Made this for anyone cruising down the Nairobi Expressway at midnight 🌃', trackId: 'tr3', time: '3h ago', likes: 21, likedByMe: true },
        { id: 'c4', authorId: 'fr-kev', text: 'Westlands Drift goes crazy on CarPlay!', trackId: 'tr3', time: '1h ago', likes: 6, likedByMe: false }
    ],
    'pl-zuri-sunset': [
        { id: 'c5', authorId: 'fr-zuri', text: 'Welcome to the mutuals club! Tell me which R&B classic I should add next 💫', trackId: 'tr6', time: '1d ago', likes: 19, likedByMe: false }
    ],
    'pl-vibe': [
        { id: 'c6', authorId: 'fr-tariq', text: 'Built my entire frontend while looping Track 1.', trackId: 'tr5', time: '5h ago', likes: 11, likedByMe: false }
    ]
};
