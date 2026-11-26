// =====================================================================
// 5B. WEB DESKTOP 3-COLUMN RENDERING ENGINE (SHARED STATE WITH MOBILE)
// =====================================================================
function switchWebMainView(viewName) {
    activeTab = viewName;
    activePlaylistId = null;
    activeProfileFriendId = null;

    ['home', 'search', 'studio'].forEach(v => {
        const btn = document.getElementById(`web-nav-${v}`);
        if (!btn) return;
        if (v === viewName) {
            btn.className = 'w-full flex items-center space-x-3.5 px-3 py-2 rounded-xl text-xs font-extrabold transition bg-white/10 text-white';
        } else {
            btn.className = 'w-full flex items-center space-x-3.5 px-3 py-2 rounded-xl text-xs font-extrabold transition text-zinc-400 hover:text-white hover:bg-white/5';
        }
    });
    renderWebDesktop();
}

function setWebLibraryFilter(filter) {
    libraryFilter = filter;
    ['All', 'Friends', 'Mine'].forEach(f => {
        const el = document.getElementById(`wlib-${f}`);
        if (!el) return;
        if (f === filter) {
            el.style.background = 'var(--accent-color)';
            el.className = 'px-2.5 py-1 rounded-full text-[11px] font-bold text-black';
        } else {
            el.style.background = '';
            el.className = 'px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/10 text-white';
        }
    });
    renderWebDesktop();
}

function switchWebRightTab(tab) {
    webRightTab = tab;
    ['chat', 'now', 'lyrics', 'queue'].forEach(t => {
        const btn = document.getElementById(`wright-${t}`);
        if (!btn) return;
        if (t === tab) {
            btn.style.background = 'var(--accent-color)';
            btn.className = 'py-1.5 rounded-lg text-[10px] font-black transition text-black';
        } else {
            btn.style.background = '';
            btn.className = 'py-1.5 rounded-lg text-[10px] font-black transition text-zinc-400 hover:text-white';
        }
    });
    renderWebRightPanel();
}

function renderWebDesktop() {
    renderWebLibrarySidebar();
    renderWebCenterViewport();
    renderWebRightPanel();
}

function renderWebLibrarySidebar() {
    const listEl = document.getElementById('web-library-list');
    if (!listEl) return;

    const filtered = PLAYLISTS.filter(pl => {
        if (libraryFilter === 'Friends') return pl.ownerId && pl.ownerId !== 'me';
        if (libraryFilter === 'Mine') return !pl.ownerId || pl.ownerId === 'me';
        return true;
    });

    listEl.innerHTML = filtered.map(pl => {
        const owner = FRIENDS.find(f => f.id === pl.ownerId);
        const isLocked = owner && getFriendFollowState(owner.id) !== 'mutual';
        const isActive = activePlaylistId === pl.id;
        const cCount = getPlaylistCommentCount(pl.id);
        return `
            <div onclick="openMobilePlaylistView('${pl.id}')" class="p-2 rounded-xl flex items-center justify-between cursor-pointer transition ${isActive ? 'bg-white/15 border border-white/15' : 'hover:bg-white/5'}">
                <div class="flex items-center space-x-2.5 overflow-hidden">
                    <div class="relative w-11 h-11 flex-shrink-0">
                        <img src="${pl.cover}" class="w-11 h-11 rounded-lg object-cover ${isLocked ? 'blur-[2px] opacity-50' : ''}" alt="">
                        ${owner ? `<img src="${owner.avatar}" class="w-4 h-4 rounded-full object-cover border border-black absolute -bottom-0.5 -right-0.5" alt="">` : ''}
                    </div>
                    <div class="overflow-hidden">
                        <p class="text-xs font-extrabold text-white truncate">${pl.name}</p>
                        <p class="text-[10px] text-zinc-400 truncate">
                            ${owner ? `By ${owner.name} • ` : 'Your Mix • '}
                            ${isLocked ? '🔒 Follow back' : `💬 ${cCount}`}
                        </p>
                    </div>
                </div>
                ${isLocked ? `
                    <button onclick="toggleFollowFriend('${owner.id}', event)" class="px-2 py-1 rounded-full text-[9px] font-black text-black flex-shrink-0" style="background: var(--accent-color)">Follow</button>
                ` : ''}
            </div>
        `;
    }).join('');
}

function renderWebCenterViewport() {
    const center = document.getElementById('web-center-viewport');
    if (!center) return;

    if (activeProfileFriendId) {
        const friend = FRIENDS.find(f => f.id === activeProfileFriendId) || FRIENDS[0];
        center.innerHTML = `<div class="max-w-2xl mx-auto">${buildFriendProfileHTML(friend)}</div>`;
        return;
    }

    if (activePlaylistId) {
        const pl = PLAYLISTS.find(p => p.id === activePlaylistId) || PLAYLISTS[0];
        center.innerHTML = buildWebPlaylistTableHTML(pl);
        return;
    }

    if (activeTab === 'search') {
        center.innerHTML = `<div class="max-w-3xl mx-auto">${buildMobileSearchHTML(webSearchQuery)}</div>`;
        return;
    }

    if (activeTab === 'studio') {
        center.innerHTML = `<div class="max-w-2xl mx-auto">${buildMobileAlbedoStudioHTML()}</div>`;
        return;
    }

    // Default Web Home View (Spotify Desktop Architecture + Mutual Friend Playlists)
    const friendPlaylists = PLAYLISTS.filter(p => p.ownerId && p.ownerId !== 'me');
    center.innerHTML = `
        <!-- Top Greeting & Mutual Friends Status Strip -->
        <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mb-6 pb-4 border-b border-white/10">
            <div>
                <span class="apple-kicker block mb-1" style="color: var(--accent-color)">Spotmirror Web • Apple Music Vibrancy × Spotify Framework</span>
                <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Listen Now</h1>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                ${FRIENDS.map(fr => {
                    const isMut = getFriendFollowState(fr.id) === 'mutual';
                    return `
                        <button onclick="openFriendProfile('${fr.id}')" class="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-xs">
                            <img src="${fr.avatar}" class="w-5 h-5 rounded-full object-cover" alt="">
                            <span class="font-bold text-white text-[11px]">${fr.name}</span>
                            <span class="text-[9px] px-1.5 rounded text-black font-black" style="background: ${isMut ? 'var(--accent-color)' : '#52525b'}">${isMut ? 'Mutual' : 'Follow Back'}</span>
                        </button>
                    `;
                }).join('')}
            </div>
        </div>

        <!-- 6-Card Spotify Quick-Pick Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-3 mb-7">
            ${PLAYLISTS.slice(0, 6).map(pl => {
                const owner = FRIENDS.find(f => f.id === pl.ownerId);
                const isLocked = owner && getFriendFollowState(owner.id) !== 'mutual';
                const cCount = getPlaylistCommentCount(pl.id);
                return `
                    <div onclick="openMobilePlaylistView('${pl.id}')" class="bg-white/[0.06] hover:bg-white/[0.12] backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden flex items-center justify-between pr-3 cursor-pointer group transition h-16 shadow-lg">
                        <div class="flex items-center space-x-3 overflow-hidden min-w-0">
                            <img src="${pl.cover}" class="w-16 h-16 object-cover flex-shrink-0 ${isLocked ? 'blur-[2px] opacity-60' : ''}" alt="">
                            <div class="overflow-hidden min-w-0">
                                <p class="text-[13px] font-bold text-white truncate tracking-tight">${pl.name}</p>
                                <p class="text-[11px] text-zinc-400 truncate">${isLocked ? '🔒 Follow back ' + owner.name : `💬 ${cCount} comments`}</p>
                            </div>
                        </div>
                        <div class="w-9 h-9 rounded-full text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-lg flex-shrink-0" style="background: var(--accent-color)">
                            <i class="fa-solid ${isLocked ? 'fa-lock' : 'fa-play ml-0.5'} text-xs"></i>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>

        <!-- Apple Music Editorial Hero Banner Inside Spotify Center Canvas -->
        <div onclick="playTrackById('tr1')" class="relative min-h-[12rem] rounded-3xl overflow-hidden mb-7 border border-white/15 shadow-2xl cursor-pointer group">
            <img src="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=900&auto=format&fit=crop&q=85" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700" alt="Mary J. Blige">
            <div class="relative min-h-[12rem] bg-gradient-to-r from-black/95 via-black/70 to-black/20 p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div class="flex flex-wrap items-center gap-2">
                    <span class="apple-kicker px-2.5 py-0.5 rounded-full text-black" style="background: var(--accent-color)">ALBEDO SPATIAL PREMIERE</span>
                    <span class="text-[11px] font-semibold text-white/75">24-Bit / 96kHz Lossless</span>
                </div>
                <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div class="max-w-md">
                        <h2 class="text-xl sm:text-2xl font-extrabold text-white leading-tight">Take Me as I Am — Mary J. Blige</h2>
                        <p class="text-xs text-zinc-300 mt-1">Apple Music fluid editorial typography fused into Spotify's 3-column desktop architecture.</p>
                    </div>
                    <button class="self-start sm:self-auto px-5 py-2.5 rounded-full text-xs font-extrabold text-black shadow-2xl flex items-center space-x-2 flex-shrink-0 group-hover:scale-105 transition" style="background: var(--accent-color)">
                        <i class="fa-solid ${isPlaying && currentTrack.id === 'tr1' ? 'fa-pause' : 'fa-play'}"></i>
                        <span>${isPlaying && currentTrack.id === 'tr1' ? 'Playing Now' : 'Play Premiere'}</span>
                    </button>
                </div>
            </div>
        </div>

        <!-- Friends' Shared Playlists Row (With Mutual Follow Lock / Comment Button) -->
        <div class="mb-7">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                    <h2 class="text-lg font-black text-white">Friends' Shared Playlists 🤝</h2>
                    <p class="text-xs text-zinc-400">Follow back a friend to unlock their playlist and leave track-tagged comments</p>
                </div>
                <button onclick="openCreatePlaylistModal()" class="self-start sm:self-auto flex-shrink-0 text-xs font-bold px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white">+ Share Your Own Playlist</button>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-4 gap-3">
                ${friendPlaylists.map(pl => {
                    const owner = FRIENDS.find(f => f.id === pl.ownerId) || FRIENDS[0];
                    const isMutual = getFriendFollowState(owner.id) === 'mutual';
                    const comments = playlistComments[pl.id] || [];
                    return `
                        <div onclick="openMobilePlaylistView('${pl.id}')" class="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-3 cursor-pointer flex flex-col justify-between transition group">
                            <div>
                                <div class="relative aspect-square rounded-xl overflow-hidden mb-2.5">
                                    <img src="${pl.cover}" class="w-full h-full object-cover ${isMutual ? 'group-hover:scale-105' : 'blur-sm opacity-45'} transition duration-500" alt="">
                                    <div onclick="event.stopPropagation(); openFriendProfile('${owner.id}')" class="absolute top-2 left-2 bg-black/80 px-2 py-0.5 rounded-full flex items-center space-x-1 border border-white/15">
                                        <img src="${owner.avatar}" class="w-4 h-4 rounded-full object-cover" alt="">
                                        <span class="text-[10px] font-bold text-white">${owner.name}</span>
                                    </div>
                                    ${!isMutual ? `
                                        <div class="absolute inset-0 bg-black/70 flex flex-col items-center justify-center p-2 text-center">
                                            <i class="fa-solid fa-lock text-sm mb-1" style="color: var(--accent-color)"></i>
                                            <p class="text-[10px] font-bold text-white">${owner.name} follows you</p>
                                            <button onclick="toggleFollowFriend('${owner.id}', event)" class="mt-1.5 px-2.5 py-1 rounded-full text-[10px] font-black text-black" style="background: var(--accent-color)">Follow Back</button>
                                        </div>
                                    ` : ''}
                                </div>
                                <h4 class="text-xs font-extrabold text-white truncate">${pl.name}</h4>
                                <p class="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">${pl.desc || pl.subtitle}</p>
                            </div>
                            <div class="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[10px]">
                                <span style="color: var(--accent-color)" class="font-bold">💬 ${comments.length} comments</span>
                                <span class="text-zinc-400">${pl.trackIds.length} songs</span>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>

        <!-- Full Catalog Quick Table on Web Home -->
        <div>
            <h2 class="text-lg font-black text-white mb-3">Albedo Lossless Catalog</h2>
            <div class="space-y-1.5">
                ${TRACKS.map((tr, i) => renderMobileTrackRow(tr, i + 1)).join('')}
            </div>
        </div>
    `;
}

function buildWebPlaylistTableHTML(pl) {
    const plTracks = pl.trackIds.map(id => TRACKS.find(t => t.id === id)).filter(Boolean);
    const owner = FRIENDS.find(f => f.id === pl.ownerId);
    const comments = playlistComments[pl.id] || [];

    return `
        <div class="flex items-center justify-between gap-2 mb-4">
            <button onclick="activePlaylistId = null; renderAllViews();" class="flex items-center space-x-1.5 text-xs font-bold text-zinc-300 hover:text-white">
                <i class="fa-solid fa-chevron-left"></i>
                <span>Back to Home</span>
            </button>
            <button onclick="openCreatePlaylistModal()" class="text-xs font-bold px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 text-white">
                <i class="fa-solid fa-pen-to-square mr-1" style="color: var(--accent-color)"></i>Amend / New Playlist
            </button>
        </div>

        <!-- Spotify Desktop Playlist Banner -->
        <div class="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-5 mb-6 pb-5 border-b border-white/10">
            <img src="${pl.cover}" class="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover shadow-2xl border border-white/15 flex-shrink-0" alt="">
            <div class="space-y-1.5 flex-1 min-w-0">
                <span class="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded text-black" style="background: var(--accent-color)">
                    ${owner ? `Mutual Friend Playlist • ${owner.name}` : 'Personal Albedo Playlist'}
                </span>
                <h1 class="text-2xl sm:text-3xl font-black text-white tracking-tight break-words">${pl.name}</h1>
                <p class="text-xs text-zinc-300">${pl.desc || pl.subtitle}</p>
                <div class="flex flex-wrap items-center gap-3 pt-2">
                    <button onclick="playTrackById('${plTracks[0]?.id || 'tr1'}')" class="px-5 py-2 rounded-full text-xs font-black text-black shadow-lg flex items-center space-x-1.5" style="background: var(--accent-color)">
                        <i class="fa-solid fa-play"></i>
                        <span>Play Playlist</span>
                    </button>
                    <span class="text-xs text-zinc-400">${plTracks.length} songs • ${comments.length} friend comments</span>
                </div>
            </div>
        </div>

        <!-- Two-Column Split Inside Web Playlist View: Left Tracks Table + Right Live Playlist Comments -->
        <div class="grid grid-cols-1 2xl:grid-cols-12 gap-5">
            <div class="2xl:col-span-7 space-y-2 min-w-0">
                <h3 class="text-xs font-black uppercase tracking-wider text-zinc-400 mb-2">Playlist Tracks (${plTracks.length})</h3>
                ${plTracks.map((tr, i) => renderMobileTrackRow(tr, i + 1)).join('')}
            </div>

            <div class="2xl:col-span-5 space-y-3 min-w-0">
                <h3 class="text-xs font-black uppercase tracking-wider text-zinc-400">Mutual Friend Comments (${comments.length})</h3>
                <form onsubmit="submitPlaylistComment(event, '${pl.id}')" class="bg-white/5 rounded-2xl p-3 space-y-2.5 border border-white/10">
                    <div class="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pb-1">
                        <span class="text-[10px] text-zinc-400 flex-shrink-0">Tag track:</span>
                        ${plTracks.map(t => `
                            <button type="button" onclick="selectCommentTrackTag('${t.id}')" class="px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0 transition ${selectedCommentTrackTag === t.id ? 'text-black' : 'bg-white/10 text-zinc-300'}" style="${selectedCommentTrackTag === t.id ? 'background: var(--accent-color)' : ''}">
                                🎵 ${t.title}
                            </button>
                        `).join('')}
                    </div>
                    <div class="flex items-center space-x-2">
                        <input id="pl-comment-input" type="text" placeholder="Comment on ${pl.name}..." class="flex-1 min-w-0 bg-black/60 border border-white/15 rounded-full px-3.5 py-2 text-xs text-white focus:outline-none">
                        <button type="submit" class="px-4 py-2 rounded-full text-xs font-black text-black" style="background: var(--accent-color)">Post</button>
                    </div>
                </form>
                <div class="space-y-2 max-h-80 overflow-y-auto web-scroll pr-1">
                    ${comments.slice().reverse().map(c => renderPlaylistCommentCard(pl.id, c)).join('')}
                </div>
            </div>
        </div>
    `;
}

function renderWebRightPanel() {
    const box = document.getElementById('web-right-content');
    if (!box) return;

    if (webRightTab === 'chat') {
        box.innerHTML = buildMobileChatJamHTML(true);
        scrollToBottomOfChat();
        return;
    }

    if (webRightTab === 'lyrics') {
        const lines = currentTrack.lyrics || [];
        box.innerHTML = `
            <div class="flex-1 overflow-y-auto web-scroll space-y-4 p-2">
                <span class="text-[10px] font-black uppercase tracking-widest" style="color: var(--accent-color)">Synced Live Lyrics • Tap Line to Seek</span>
                ${lines.map((l, idx) => `
                    <p id="web-lyric-line-${idx}" onclick="seekToSeconds(${l.t})" class="lyric-line lyric-inactive text-base font-extrabold hover:text-white cursor-pointer">${l.text}</p>
                `).join('')}
            </div>
        `;
        return;
    }

    if (webRightTab === 'queue') {
        box.innerHTML = `
            <div class="flex-1 overflow-y-auto web-scroll space-y-2 pr-1">
                <span class="text-[10px] font-black uppercase tracking-widest text-zinc-400">Up Next in Queue</span>
                ${queue.map((tr, i) => renderMobileTrackRow(tr, i + 1)).join('')}
            </div>
        `;
        return;
    }

    // Now Playing Card
    box.innerHTML = `
        <div class="flex-1 flex flex-col justify-between overflow-y-auto web-scroll pr-1">
            <div class="space-y-3">
                <img src="${currentTrack.cover}" class="w-full aspect-square rounded-2xl object-cover shadow-2xl border border-white/15" alt="">
                <div>
                    <h3 class="text-lg font-black text-white">${currentTrack.title}</h3>
                    <p class="text-xs text-zinc-400">${currentTrack.artist} • ${currentTrack.album}</p>
                </div>
                ${IS_DEMO ? `
                <div class="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                    <span class="text-[10px] font-black uppercase tracking-wider" style="color: var(--accent-color)">Frontend Prototype Info</span>
                    <p class="text-xs text-zinc-300"> Audio & social state are synced across Web Desktop and Mobile iOS views.</p>
                </div>` : ''}
            </div>
        </div>
    `;
}

// =====================================================================
// 5C. PLAYLIST CREATOR & FRONTEND AMENDMENT MODAL LOGIC
// =====================================================================
function openCreatePlaylistModal() {
    const m = document.getElementById('playlist-creator-modal');
    if (m) {
        m.classList.remove('hidden');
        m.classList.add('flex');
    }
}

function closeCreatePlaylistModal() {
    const m = document.getElementById('playlist-creator-modal');
    if (m) {
        m.classList.add('hidden');
        m.classList.remove('flex');
    }
}

function handleCreateCustomPlaylist(e) {
    e.preventDefault();
    const nameInput = document.getElementById('new-pl-name');
    const descInput = document.getElementById('new-pl-desc');
    const checked = Array.from(document.querySelectorAll('input[name="new-pl-tracks"]:checked')).map(el => el.value);

    const title = (nameInput.value || '').trim() || 'Custom Albedo Mix';
    const desc = (descInput.value || '').trim() || 'Created in Spotmirror Frontend Prototype';
    const trackIds = checked.length > 0 ? checked : ['tr1', 'tr3'];
    const firstTrack = TRACKS.find(t => t.id === trackIds[0]) || TRACKS[0];

    const newPl = {
        id: 'pl-custom-' + Date.now(),
        name: title,
        subtitle: 'Custom Prototype Mix',
        desc: desc,
        cover: firstTrack.cover,
        trackIds: trackIds,
        ownerId: 'me',
        followers: 1
    };

    PLAYLISTS.unshift(newPl);
    const saved = JSON.parse(localStorage.getItem('sm_custom_playlists') || '[]');
    saved.push(newPl);
    localStorage.setItem('sm_custom_playlists', JSON.stringify(saved));

    playlistComments[newPl.id] = [
        { id: 'c-init-' + Date.now(), authorId: 'fr-kev', text: `Fire track selection on "${title}"! 🔥`, trackId: trackIds[0], time: 'Just now', likes: 3, likedByMe: false }
    ];
    localStorage.setItem('sm_mob_pl_comments', JSON.stringify(playlistComments));

    nameInput.value = '';
    descInput.value = '';
    closeCreatePlaylistModal();
    openMobilePlaylistView(newPl.id);
}

function setMasterVolume(val) {
    audio.volume = parseFloat(val);
}
