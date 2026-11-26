// =====================================================================
// 5. MOBILE TAB NAVIGATION & VIEW BUILDERS
// =====================================================================
function switchMobileTab(tab) {
    // Shared view HTML (friend profiles, home cards) calls this from web mode too,
    // where "chat" and "library" live in side panels rather than the main view.
    if (platformMode === 'web') {
        if (tab === 'chat') {
            activePlaylistId = null;
            activeProfileFriendId = null;
            renderWebCenterViewport();
            switchWebRightTab('chat');
            if (window.innerWidth < 1024) {
                document.getElementById('web-right-aside')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        } else if (tab === 'library') {
            switchWebMainView('home');
            if (window.innerWidth < 1024) {
                document.getElementById('web-library-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        } else {
            switchWebMainView(tab);
        }
        return;
    }

    activeTab = tab;
    activePlaylistId = null;
    activeProfileFriendId = null;

    ['home', 'search', 'chat', 'library', 'studio'].forEach(t => {
        const btn = document.getElementById(`mtab-${t}`);
        if (!btn) return;
        if (t === tab) {
            btn.style.color = 'var(--accent-color)';
        } else {
            btn.style.color = '#A1A1AA';
        }
    });

    if (tab === 'chat') {
        const badge = document.getElementById('chat-tab-badge');
        if (badge) badge.classList.add('hidden');
    }

    renderAllViews();
    scrollActiveViewToTop();
}

function openMobilePlaylistView(plId, defaultSection = 'tracks') {
    const pl = PLAYLISTS.find(p => p.id === plId);
    if (pl && pl.ownerId && pl.ownerId !== 'me') {
        const fState = getFriendFollowState(pl.ownerId);
        if (fState !== 'mutual') {
            // Open the friend's profile so user can Follow Back to unlock
            openFriendProfile(pl.ownerId);
            return;
        }
    }
    activeProfileFriendId = null;
    activePlaylistId = plId;
    playlistDetailTab = defaultSection;
    selectedCommentTrackTag = '';
    renderAllViews();
    scrollActiveViewToTop();
}

function openFriendProfile(friendId) {
    activePlaylistId = null;
    activeProfileFriendId = friendId;
    renderAllViews();
    scrollActiveViewToTop();
}

function getFriendFollowState(friendId) {
    return friendFollowStates[friendId] || 'follows_you';
}

function toggleFollowFriend(friendId, e) {
    if (e) e.stopPropagation();
    const friend = FRIENDS.find(f => f.id === friendId);
    if (!friend) return;
    const current = getFriendFollowState(friendId);
    let nextState = 'mutual';
    if (current === 'mutual') {
        nextState = 'follows_you';
    } else {
        nextState = 'mutual';
    }
    friendFollowStates[friendId] = nextState;
    localStorage.setItem('sm_mob_follows', JSON.stringify(friendFollowStates));

    if (nextState === 'mutual') {
        triggerIslandNotification(friend, `Mutual Follow Unlocked 🤝 You can now view & comment on ${friend.name}'s playlists!`);
    } else {
        triggerIslandNotification(friend, `Unfollowed ${friend.name}. Follow back anytime to unlock their mixes.`);
    }
    renderAllViews();
}

function getPlaylistCommentCount(plId) {
    return (playlistComments[plId] || []).length;
}



function renderActiveMobileTab() {
    const container = document.getElementById('mobile-scroll-view');
    if (!container) return;

    if (activeProfileFriendId) {
        const friend = FRIENDS.find(f => f.id === activeProfileFriendId) || FRIENDS[0];
        container.innerHTML = buildFriendProfileHTML(friend);
        return;
    }

    if (activePlaylistId) {
        const pl = PLAYLISTS.find(p => p.id === activePlaylistId) || PLAYLISTS[0];
        container.innerHTML = buildMobilePlaylistDetailHTML(pl);
        return;
    }

    if (activeTab === 'home') {
        container.innerHTML = buildMobileHomeHTML();
    } else if (activeTab === 'search') {
        container.innerHTML = buildMobileSearchHTML(webSearchQuery);
    } else if (activeTab === 'chat') {
        container.innerHTML = buildMobileChatJamHTML(false);
        scrollToBottomOfChat();
    } else if (activeTab === 'library') {
        container.innerHTML = buildMobileLibraryHTML();
    } else if (activeTab === 'studio') {
        container.innerHTML = buildMobileAlbedoStudioHTML();
    }
}

// ---------------------------------------------------------------------
// TAB 1: SPOTIFY × APPLE MUSIC HYBRID HOME
// ---------------------------------------------------------------------
function buildMobileHomeHTML() {
    const filters = ['All', 'Friends Mixes', 'R&B Classics', 'Listen Together'];
    const friendPlaylists = PLAYLISTS.filter(p => p.ownerId && p.ownerId !== 'me');
    const pendingFollowBacks = FRIENDS.filter(f => getFriendFollowState(f.id) !== 'mutual');

    return `
        <!-- Top Brand Header + Spotify Filter Pills -->
        <div class="flex items-center justify-between gap-3 mb-4 pt-1">
            <div class="flex items-center space-x-2 flex-shrink-0">
                <!-- Upside-down Crimson Spotmirror SVG Logo -->
                <div class="w-8 h-8 rounded-full flex items-center justify-center shadow-lg" style="background: var(--accent-color)">
                    <svg viewBox="0 0 24 24" class="w-4 h-4 fill-black">
                        <path d="M4.2 8.2C9.2 11.2 14.8 11.2 19.8 8.2C20.4 7.8 21.1 8.1 21.4 8.7C21.7 9.3 21.5 10.1 20.9 10.4C15.2 13.8 8.8 13.8 3.1 10.4C2.5 10.1 2.3 9.3 2.6 8.7C2.9 8.1 3.6 7.8 4.2 8.2Z"/>
                        <path d="M5.8 12.6C9.9 14.9 14.1 14.9 18.2 12.6C18.7 12.3 19.4 12.5 19.7 13.0C20.0 13.5 19.8 14.2 19.3 14.5C14.6 17.1 9.4 17.1 4.7 14.5C4.2 14.2 4.0 13.5 4.3 13.0C4.6 12.5 5.3 12.3 5.8 12.6Z"/>
                        <path d="M7.5 16.8C10.5 18.4 13.5 18.4 16.5 16.8C16.9 16.6 17.5 16.7 17.8 17.2C18.0 17.6 17.9 18.2 17.4 18.5C13.9 20.4 10.1 20.4 6.6 18.5C6.1 18.2 6.0 17.6 6.2 17.2C6.5 16.7 7.1 16.6 7.5 16.8Z"/>
                    </svg>
                </div>
                <span class="text-base font-black tracking-tight text-white">Spotmirror</span>
                <button onclick="SpotMirrorSubs.open()" aria-label="Premium plans" class="w-7 h-7 rounded-full flex items-center justify-center bg-white/10 flex-shrink-0">
                    <i class="fa-solid fa-crown text-[11px]" style="color: var(--accent-color)"></i>
                </button>
            </div>

            <div class="flex items-center space-x-1.5 overflow-x-auto no-scrollbar min-w-0">
                ${filters.map(f => `
                    <button onclick="setHomeFilter('${f}')" class="px-3 py-1 rounded-full text-[11px] font-bold transition whitespace-nowrap ${homeFilter === f ? 'text-black' : 'bg-white/10 text-white'}" style="${homeFilter === f ? 'background: var(--accent-color)' : ''}">
                        ${f}
                    </button>
                `).join('')}
            </div>
        </div>

        <!-- Friends Listening Live Strip (Mini Social Bar on Home) -->
        <div class="albedo-card rounded-2xl p-2.5 mb-4 flex items-center justify-between">
            <div onclick="switchMobileTab('chat')" class="flex items-center space-x-2.5 overflow-hidden cursor-pointer flex-1">
                <div class="flex -space-x-2 overflow-hidden">
                    ${FRIENDS.map(fr => `<img src="${fr.avatar}" class="inline-block h-7 w-7 rounded-full ring-2 ring-black object-cover" alt="">`).join('')}
                </div>
                <div class="overflow-hidden">
                    <p class="text-[11px] font-bold text-white truncate">${FRIENDS.filter(f => getFriendFollowState(f.id) === 'mutual').length} Mutual Friends • ${pendingFollowBacks.length} Follow Requests</p>
                    <p class="text-[10px] text-zinc-400 truncate">Follow back friends to unlock & comment on their playlists</p>
                </div>
            </div>
            <button onclick="switchMobileTab('chat')" class="px-2.5 py-1 rounded-full text-[10px] font-black text-black flex-shrink-0 ml-2" style="background: var(--accent-color)">Social</button>
        </div>

        <!-- Spotify Mobile 2-Column 6-Card Quick-Pick Grid -->
        <div class="grid grid-cols-2 gap-2 mb-6">
            ${PLAYLISTS.slice(0, 6).map(pl => {
                const owner = FRIENDS.find(f => f.id === pl.ownerId);
                const isLocked = owner && getFriendFollowState(owner.id) !== 'mutual';
                const cCount = getPlaylistCommentCount(pl.id);
                return `
                    <div onclick="openMobilePlaylistView('${pl.id}')" class="albedo-card rounded-xl overflow-hidden flex items-center space-x-2.5 pr-2 cursor-pointer active:scale-95 transition h-14 relative">
                        <div class="relative w-14 h-14 flex-shrink-0">
                            <img src="${pl.cover}" class="w-14 h-14 object-cover ${isLocked ? 'blur-[2px] opacity-60' : ''}" alt="${pl.name}">
                            ${owner ? `<img src="${owner.avatar}" class="w-5 h-5 rounded-full object-cover border border-black absolute bottom-0.5 right-0.5" title="${owner.name}">` : ''}
                            ${isLocked ? `<div class="absolute inset-0 bg-black/50 flex items-center justify-center"><i class="fa-solid fa-lock text-xs text-white"></i></div>` : ''}
                        </div>
                        <div class="overflow-hidden flex-1">
                            <span class="text-[11px] font-extrabold text-white line-clamp-1 leading-tight">${pl.name}</span>
                            <span class="text-[9px] text-zinc-400 flex items-center space-x-1 mt-0.5">
                                ${isLocked
                                    ? `<span style="color: var(--accent-color)" class="font-bold">Follow back to unlock</span>`
                                    : `<i class="fa-regular fa-comment-dots"></i><span>${cCount} comments</span>`}
                            </span>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>

        <!-- NEW: Friends' Shared Playlists Shelf (Mutual Follow Unlocks & Comments) -->
        <div class="mb-6">
            <div class="flex items-center justify-between mb-2.5">
                <div>
                    <div class="flex items-center space-x-1.5">
                        <span class="text-[10px] font-black uppercase tracking-widest" style="color: var(--accent-color)">Mutual Circle</span>
                        <span class="text-[9px] bg-white/10 text-zinc-300 px-1.5 py-0.5 rounded-full font-bold">Interactive Comments</span>
                    </div>
                    <h3 class="text-base font-black text-white tracking-tight">Friends' Shared Playlists</h3>
                </div>
                <button onclick="switchMobileTab('chat')" class="text-[11px] font-bold text-zinc-400">Manage Friends</button>
            </div>

            <div class="flex space-x-3.5 overflow-x-auto no-scrollbar pb-2">
                ${friendPlaylists.map(pl => {
                    const owner = FRIENDS.find(f => f.id === pl.ownerId) || FRIENDS[0];
                    const isMutual = getFriendFollowState(owner.id) === 'mutual';
                    const comments = playlistComments[pl.id] || [];
                    return `
                        <div onclick="openMobilePlaylistView('${pl.id}')" class="w-44 flex-shrink-0 albedo-card rounded-2xl p-2.5 cursor-pointer group relative overflow-hidden flex flex-col justify-between">
                            <div>
                                <div class="relative w-full h-36 rounded-xl overflow-hidden mb-2 border border-white/10">
                                    <img src="${pl.cover}" class="w-full h-full object-cover transition duration-500 ${isMutual ? 'group-hover:scale-105' : 'blur-sm scale-105 opacity-50'}" alt="${pl.name}">
                                    <!-- Friend Owner Pill Top-Left -->
                                    <div onclick="event.stopPropagation(); openFriendProfile('${owner.id}')" class="absolute top-2 left-2 bg-black/80 backdrop-blur-md px-2 py-1 rounded-full flex items-center space-x-1.5 border border-white/15">
                                        <img src="${owner.avatar}" class="w-4 h-4 rounded-full object-cover" alt="">
                                        <span class="text-[10px] font-bold text-white truncate max-w-[75px]">${owner.name}</span>
                                        ${isMutual ? `<i class="fa-solid fa-user-check text-[8px]" style="color: var(--accent-color)"></i>` : ''}
                                    </div>
                                    <!-- Comment Count Pill Top-Right -->
                                    <div onclick="event.stopPropagation(); openMobilePlaylistView('${pl.id}', 'comments')" class="absolute top-2 right-2 bg-black/80 backdrop-blur-md px-2 py-1 rounded-full flex items-center space-x-1 border border-white/15">
                                        <i class="fa-solid fa-comment-dots text-[9px]" style="color: var(--accent-color)"></i>
                                        <span class="text-[10px] font-extrabold text-white">${comments.length}</span>
                                    </div>

                                    ${!isMutual ? `
                                        <!-- Locked Overlay Requiring Mutual Follow -->
                                        <div class="absolute inset-0 bg-black/65 flex flex-col items-center justify-center p-3 text-center">
                                            <div class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center mb-1.5 border border-white/20">
                                                <i class="fa-solid fa-lock text-xs" style="color: var(--accent-color)"></i>
                                            </div>
                                            <p class="text-[10px] font-extrabold text-white leading-tight">${owner.name} follows you</p>
                                            <button onclick="toggleFollowFriend('${owner.id}', event)" class="mt-2 px-3 py-1 rounded-full text-[10px] font-black text-black shadow-lg" style="background: var(--accent-color)">
                                                Follow Back to Unlock
                                            </button>
                                        </div>
                                    ` : ''}
                                </div>
                                <p class="text-xs font-extrabold text-white truncate">${pl.name}</p>
                                <p class="text-[10px] text-zinc-400 line-clamp-1 mt-0.5">${pl.desc || pl.subtitle}</p>
                            </div>

                            <!-- Latest Friend Comment Preview Footer -->
                            <div class="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[10px]">
                                ${isMutual && comments.length > 0 ? `
                                    <span class="text-zinc-300 truncate"><i class="fa-regular fa-comment mr-1" style="color: var(--accent-color)"></i>"${comments[comments.length - 1].text}"</span>
                                ` : `
                                    <span class="text-zinc-400 truncate"><i class="fa-solid fa-lock mr-1"></i>Mutual Friends Only</span>
                                `}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>

        <!-- Apple Music Hero Spotlight Card -->
        <div class="mb-6">
            <div class="flex items-center justify-between mb-2">
                <span class="text-[10px] font-black uppercase tracking-widest" style="color: var(--accent-color)">Featured Albedo Premiere</span>
                <span class="text-[10px] text-zinc-400">Spatial Audio</span>
            </div>
            <div onclick="playTrackById('tr1'); openFullNowPlayingSheet();" class="relative h-44 rounded-3xl overflow-hidden shadow-2xl border border-white/10 cursor-pointer group">
                <img src="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=700&auto=format&fit=crop&q=80" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="Mary J. Blige">
                <div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent p-4 flex flex-col justify-end">
                    <span class="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded text-black w-fit mb-1" style="background: var(--accent-color)">R&B Classic</span>
                    <h3 class="text-lg font-black text-white leading-tight">Take Me as I Am</h3>
                    <p class="text-xs text-zinc-300">Mary J. Blige • Tap for Synced Live Lyrics</p>
                </div>
                <button onclick="event.stopPropagation(); playTrackById('tr1')" class="absolute bottom-3.5 right-3.5 w-11 h-11 rounded-full text-black flex items-center justify-center shadow-2xl" style="background: var(--accent-color)">
                    <i class="fa-solid ${isPlaying && currentTrack.id === 'tr1' ? 'fa-pause' : 'fa-play ml-0.5'} text-sm"></i>
                </button>
            </div>
        </div>

        <!-- Horizontal Carousel: Heavy Rotation -->
        <div class="mb-6">
            <div class="flex items-center justify-between mb-3">
                <h3 class="text-base font-black text-white tracking-tight">Heavy Rotation</h3>
                <button onclick="switchMobileTab('library')" class="text-[11px] font-bold text-zinc-400">See All</button>
            </div>
            <div class="flex space-x-3.5 overflow-x-auto no-scrollbar pb-1">
                ${TRACKS.map(tr => `
                    <div onclick="playTrackById('${tr.id}')" class="w-32 flex-shrink-0 cursor-pointer group">
                        <div class="relative w-32 h-32 rounded-2xl overflow-hidden mb-2 border border-white/10 shadow-md">
                            <img src="${tr.cover}" class="w-full h-full object-cover" alt="${tr.title}">
                            <div class="absolute bottom-2 right-2 w-8 h-8 rounded-full text-black flex items-center justify-center shadow-lg" style="background: var(--accent-color)">
                                <i class="fa-solid ${isPlaying && currentTrack.id === tr.id ? 'fa-pause' : 'fa-play ml-0.5'} text-xs"></i>
                            </div>
                        </div>
                        <p class="text-xs font-extrabold truncate ${currentTrack.id === tr.id ? '' : 'text-white'}" style="${currentTrack.id === tr.id ? 'color: var(--accent-color)' : ''}">${tr.title}</p>
                        <p class="text-[11px] text-zinc-400 truncate">${tr.artist}</p>
                    </div>
                `).join('')}
            </div>
        </div>

        <!-- Quick Track List on Home -->
        <div>
            <h3 class="text-base font-black text-white tracking-tight mb-2.5">Top Albedo Tracks Today</h3>
            <div class="space-y-1.5">
                ${TRACKS.map((tr, i) => renderMobileTrackRow(tr, i + 1)).join('')}
            </div>
        </div>
    `;
}

function setHomeFilter(f) {
    homeFilter = f;
    if (f === 'Listen Together') {
        switchMobileTab('chat');
        return;
    }
    if (f === 'Friends Mixes') {
        libraryFilter = 'Friends';
        switchMobileTab('library');
        return;
    }
    if (f === 'R&B Classics') {
        openMobilePlaylistView('pl-mjb');
        return;
    }
    renderActiveMobileTab();
}

function renderMobileTrackRow(tr, idx) {
    const isCur = currentTrack.id === tr.id;
    const isLiked = likedIds.includes(tr.id);
    return `
        <div onclick="playTrackById('${tr.id}')" class="hover:bg-white/[0.08] bg-white/[0.03] border border-white/[0.07] rounded-2xl p-2.5 flex items-center justify-between cursor-pointer active:scale-[0.99] transition">
            <div class="flex items-center space-x-3 overflow-hidden">
                <span class="text-xs font-semibold w-5 text-center ${isCur ? '' : 'text-zinc-500'}" style="${isCur ? 'color: var(--accent-color)' : ''}">${idx}</span>
                <img src="${tr.cover}" class="w-11 h-11 rounded-xl object-cover flex-shrink-0 shadow-md border border-white/10" alt="">
                <div class="overflow-hidden">
                    <p class="text-[13px] font-bold tracking-tight truncate ${isCur ? '' : 'text-white'}" style="${isCur ? 'color: var(--accent-color)' : ''}">${tr.title}</p>
                    <p class="text-[11px] font-medium text-zinc-400 truncate">${tr.artist} • <span class="text-zinc-500">${tr.album}</span></p>
                </div>
            </div>
            <div class="flex items-center space-x-3 pr-1.5 flex-shrink-0" onclick="event.stopPropagation()">
                <span class="text-[11px] font-medium text-zinc-500 hidden sm:inline">${tr.duration}</span>
                <button onclick="shareTrackToActiveFriend('${tr.id}')" title="Send to Friend Chat" class="text-zinc-400 hover:text-white text-xs transition">
                    <i class="fa-solid fa-paper-plane"></i>
                </button>
                <button onclick="toggleLikeTrack('${tr.id}')" class="text-xs transition">
                    <i class="fa-${isLiked ? 'solid' : 'regular'} fa-heart" style="${isLiked ? 'color: var(--accent-color)' : 'color: #A1A1AA'}"></i>
                </button>
            </div>
        </div>
    `;
}

function buildMobilePlaylistDetailHTML(pl) {
    const plTracks = pl.trackIds.map(id => TRACKS.find(t => t.id === id)).filter(Boolean);
    const owner = FRIENDS.find(f => f.id === pl.ownerId);
    const comments = playlistComments[pl.id] || [];
    const latestComment = comments.length > 0 ? comments[comments.length - 1] : null;
    const latestAuthor = latestComment
        ? (latestComment.authorId === 'me' ? { name: 'You' } : (FRIENDS.find(f => f.id === latestComment.authorId) || { name: 'Friend' }))
        : null;

    return `
        <div class="flex items-center justify-between mb-3">
            <button onclick="activePlaylistId = null; renderActiveMobileTab();" class="flex items-center space-x-1.5 text-xs font-bold text-zinc-300">
                <i class="fa-solid fa-chevron-left"></i>
                <span>Back</span>
            </button>
            ${owner ? `
                <button onclick="openFriendProfile('${owner.id}')" class="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-bold text-white">
                    <img src="${owner.avatar}" class="w-4 h-4 rounded-full object-cover" alt="">
                    <span>Curated by ${owner.name}</span>
                    <i class="fa-solid fa-handshake text-[10px]" style="color: var(--accent-color)" title="Mutual Friend"></i>
                </button>
            ` : `<span class="text-[11px] font-bold text-zinc-400">Your Personal Vault</span>`}
        </div>

        <!-- Playlist Cover & Header -->
        <div class="flex flex-col items-center text-center mb-4">
            <div class="relative mb-3">
                <img src="${pl.cover}" class="w-40 h-40 rounded-3xl object-cover shadow-2xl border border-white/15" alt="${pl.name}">
                ${owner ? `
                    <img onclick="openFriendProfile('${owner.id}')" src="${owner.avatar}" class="w-10 h-10 rounded-full object-cover border-2 border-black absolute -bottom-2 -right-2 shadow-xl cursor-pointer" style="border-color: var(--accent-color)" alt="${owner.name}">
                ` : ''}
            </div>
            <h2 class="text-xl font-black text-white">${pl.name}</h2>
            <p class="text-xs text-zinc-300 mt-0.5 max-w-[290px]">${pl.desc || pl.subtitle}</p>
            <p class="text-[11px] text-zinc-400 mt-1">${plTracks.length} songs • ${pl.followers || 48} followers • ${comments.length} comments</p>

            <div class="flex items-center space-x-2.5 mt-3.5">
                <button onclick="playTrackById('${plTracks[0]?.id || 'tr1'}')" class="px-5 py-2.5 rounded-full text-xs font-black text-black flex items-center space-x-2 shadow-lg" style="background: var(--accent-color)">
                    <i class="fa-solid fa-play"></i>
                    <span>Play Mix</span>
                </button>
                <button onclick="setPlaylistDetailSection('${playlistDetailTab === 'comments' ? 'tracks' : 'comments'}')" class="px-4 py-2.5 rounded-full text-xs font-bold bg-white/10 text-white flex items-center space-x-1.5 border border-white/10">
                    <i class="fa-solid fa-comments" style="color: var(--accent-color)"></i>
                    <span>Comments (${comments.length})</span>
                </button>
            </div>
        </div>

        <!-- Floating Latest Friend Comment Preview Pill -->
        ${latestComment ? `
            <div onclick="setPlaylistDetailSection('comments')" class="albedo-card rounded-2xl p-2.5 mb-4 flex items-center justify-between cursor-pointer border border-white/15">
                <div class="flex items-center space-x-2 overflow-hidden">
                    <span class="w-6 h-6 rounded-full flex items-center justify-center text-black text-[10px] font-black flex-shrink-0" style="background: var(--accent-color)">
                        <i class="fa-solid fa-comment-dots"></i>
                    </span>
                    <p class="text-[11px] text-zinc-200 truncate">
                        <strong class="text-white">${latestAuthor.name}:</strong> "${latestComment.text}"
                    </p>
                </div>
                <span class="text-[10px] font-extrabold ml-2 flex-shrink-0" style="color: var(--accent-color)">View all</span>
            </div>
        ` : ''}

        <!-- Segmented Switcher: Tracks vs Friend Comments -->
        <div class="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/10 mb-4">
            <button onclick="setPlaylistDetailSection('tracks')" class="py-2 rounded-xl text-xs font-black transition ${playlistDetailTab === 'tracks' ? 'text-black shadow' : 'text-zinc-400'}" style="${playlistDetailTab === 'tracks' ? 'background: var(--accent-color)' : ''}">
                <i class="fa-solid fa-music mr-1"></i>Tracks (${plTracks.length})
            </button>
            <button onclick="setPlaylistDetailSection('comments')" class="py-2 rounded-xl text-xs font-black transition ${playlistDetailTab === 'comments' ? 'text-black shadow' : 'text-zinc-400'}" style="${playlistDetailTab === 'comments' ? 'background: var(--accent-color)' : ''}">
                <i class="fa-solid fa-comments mr-1"></i>Friend Comments (${comments.length})
            </button>
        </div>

        ${playlistDetailTab === 'tracks' ? `
            <!-- Tracks List -->
            <div class="space-y-2">
                ${plTracks.map((tr, i) => renderMobileTrackRow(tr, i + 1)).join('')}
            </div>
        ` : `
            <!-- Interactive Playlist Comments Section -->
            <div class="space-y-3">
                <!-- Add Comment Box with Track Reaction Tagging -->
                <form onsubmit="submitPlaylistComment(event, '${pl.id}')" class="albedo-card rounded-2xl p-3 space-y-2.5 border border-white/15">
                    <div class="flex items-center justify-between">
                        <span class="text-[11px] font-extrabold text-white">Leave a comment on ${owner ? owner.name + "'s" : 'this'} playlist</span>
                        <span class="text-[10px] text-zinc-400">Mutuals Only 🤝</span>
                    </div>

                    <!-- Optional Track Tagging Pills -->
                    <div class="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pb-0.5">
                        <span class="text-[10px] text-zinc-400 flex-shrink-0">Tag song:</span>
                        ${plTracks.map(t => `
                            <button type="button" onclick="selectCommentTrackTag('${t.id}')" class="px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0 transition ${selectedCommentTrackTag === t.id ? 'text-black' : 'bg-white/10 text-zinc-300'}" style="${selectedCommentTrackTag === t.id ? 'background: var(--accent-color)' : ''}">
                                🎵 ${t.title}
                            </button>
                        `).join('')}
                    </div>

                    <div class="flex items-center space-x-2">
                        <input id="pl-comment-input" type="text" placeholder="Write a comment or reaction..." class="flex-1 bg-black/60 border border-white/15 rounded-full px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none">
                        <button type="submit" class="px-4 py-2 rounded-full text-xs font-black text-black flex-shrink-0 shadow-md" style="background: var(--accent-color)">
                            Post
                        </button>
                    </div>
                </form>

                <!-- Comments Feed -->
                <div class="space-y-2.5">
                    ${comments.length === 0 ? `
                        <p class="text-xs text-zinc-500 text-center py-6">No comments yet. Be the first friend to drop a reaction!</p>
                    ` : comments.slice().reverse().map(c => renderPlaylistCommentCard(pl.id, c)).join('')}
                </div>
            </div>
        `}
    `;
}

function setPlaylistDetailSection(sec) {
    playlistDetailTab = sec;
    renderAllViews();
}

function selectCommentTrackTag(trackId) {
    selectedCommentTrackTag = (selectedCommentTrackTag === trackId) ? '' : trackId;
    renderAllViews();
}

function renderPlaylistCommentCard(plId, c) {
    const isMe = c.authorId === 'me';
    const friend = isMe
        ? { name: 'You (Albedo)', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80' }
        : (FRIENDS.find(f => f.id === c.authorId) || FRIENDS[0]);
    const taggedTrack = c.trackId ? TRACKS.find(t => t.id === c.trackId) : null;

    return `
        <div class="albedo-card rounded-2xl p-3 space-y-2 border border-white/10">
            <div class="flex items-center justify-between">
                <div onclick="${!isMe ? `openFriendProfile('${friend.id}')` : ''}" class="flex items-center space-x-2 cursor-pointer">
                    <img src="${friend.avatar}" class="w-7 h-7 rounded-full object-cover border border-white/20" alt="">
                    <div>
                        <div class="flex items-center space-x-1">
                            <span class="text-xs font-extrabold text-white">${friend.name}</span>
                            <span class="text-[9px] px-1.5 py-0.2 rounded bg-white/10 text-zinc-300 font-bold">Mutual</span>
                        </div>
                        <p class="text-[9px] text-zinc-500">${c.time}</p>
                    </div>
                </div>

                <button onclick="toggleLikePlaylistComment('${plId}', '${c.id}')" class="flex items-center space-x-1 text-xs px-2 py-1 rounded-full bg-white/5">
                    <i class="fa-${c.likedByMe ? 'solid' : 'regular'} fa-heart" style="${c.likedByMe ? 'color: var(--accent-color)' : 'color: #A1A1AA'}"></i>
                    <span class="text-[10px] font-bold text-zinc-300">${c.likes || 0}</span>
                </button>
            </div>

            <p class="text-xs text-zinc-100 leading-relaxed">${c.text}</p>

            ${taggedTrack ? `
                <div onclick="playTrackById('${taggedTrack.id}')" class="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-black/70 border border-white/10 cursor-pointer">
                    <div class="flex items-center space-x-2 overflow-hidden">
                        <img src="${taggedTrack.cover}" class="w-6 h-6 rounded-md object-cover" alt="">
                        <span class="text-[10px] font-bold text-zinc-300 truncate">Referenced: <strong class="text-white">${taggedTrack.title}</strong></span>
                    </div>
                    <i class="fa-solid fa-play text-[10px]" style="color: var(--accent-color)"></i>
                </div>
            ` : ''}
        </div>
    `;
}

function submitPlaylistComment(e, plId) {
    e.preventDefault();
    const input = document.getElementById('pl-comment-input');
    if (!input || !input.value.trim()) return;
    const text = input.value.trim();

    if (!playlistComments[plId]) playlistComments[plId] = [];
    const newComment = {
        id: 'cm-' + Date.now(),
        authorId: 'me',
        text,
        trackId: selectedCommentTrackTag || null,
        time: 'Just now',
        likes: 1,
        likedByMe: true
    };
    playlistComments[plId].push(newComment);
    localStorage.setItem('sm_mob_pl_comments', JSON.stringify(playlistComments));
    selectedCommentTrackTag = '';
    renderAllViews();

    // Trigger Dynamic Island live feedback from playlist owner
    const pl = PLAYLISTS.find(p => p.id === plId);
    const owner = pl && pl.ownerId !== 'me' ? FRIENDS.find(f => f.id === pl.ownerId) : FRIENDS[0];
    if (owner) {
        setTimeout(() => {
            const autoReply = {
                id: 'cm-rep-' + Date.now(),
                authorId: owner.id,
                text: `Appreciate the love on "${pl.name}"! 🔥🙌`,
                trackId: pl.trackIds[0],
                time: 'Just now',
                likes: 2,
                likedByMe: false
            };
            playlistComments[plId].push(autoReply);
            localStorage.setItem('sm_mob_pl_comments', JSON.stringify(playlistComments));
            triggerIslandNotification(owner, `Replied to your comment on "${pl.name}"`);
            if (activePlaylistId === plId) renderAllViews();
        }, 1400);
    }
}

function toggleLikePlaylistComment(plId, commentId) {
    const list = playlistComments[plId] || [];
    const target = list.find(c => c.id === commentId);
    if (!target) return;
    target.likedByMe = !target.likedByMe;
    target.likes = Math.max(0, (target.likes || 0) + (target.likedByMe ? 1 : -1));
    localStorage.setItem('sm_mob_pl_comments', JSON.stringify(playlistComments));
    renderAllViews();
}

// ---------------------------------------------------------------------
// DEDICATED FRIEND PROFILE & MUTUAL PLAYLIST UNLOCK VIEW
// ---------------------------------------------------------------------
function buildFriendProfileHTML(friend) {
    const fState = getFriendFollowState(friend.id);
    const isMutual = fState === 'mutual';
    const friendPlaylists = PLAYLISTS.filter(p => p.ownerId === friend.id);
    const nowPlayingTr = TRACKS.find(t => t.id === friend.trackId) || TRACKS[0];

    return `
        <div class="flex items-center justify-between mb-3">
            <button onclick="activeProfileFriendId = null; renderActiveMobileTab();" class="flex items-center space-x-1.5 text-xs font-bold text-zinc-300">
                <i class="fa-solid fa-chevron-left"></i>
                <span>Back</span>
            </button>
            <span class="text-[10px] font-black uppercase tracking-widest" style="color: var(--accent-color)">Spotmirror Profile</span>
        </div>

        <!-- Friend Profile Header Card -->
        <div class="albedo-card rounded-3xl p-4 text-center mb-4 border border-white/15">
            <div class="relative inline-block mb-2">
                <img src="${friend.avatar}" class="w-24 h-24 rounded-full object-cover border-2 shadow-xl" style="border-color: var(--accent-color)" alt="${friend.name}">
                <span class="px-2 py-0.5 rounded-full text-[9px] font-black text-black absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap shadow" style="background: var(--accent-color)">
                    ${isMutual ? 'Mutual Friends 🤝' : 'Follows You'}
                </span>
            </div>
            <h2 class="text-lg font-black text-white mt-1">${friend.name}</h2>
            <p class="text-[11px] text-zinc-400">${friend.handle}</p>
            <p class="text-xs text-zinc-200 mt-2 max-w-[260px] mx-auto">${friend.bio || friend.activity}</p>

            <div class="flex items-center justify-center space-x-2.5 mt-4">
                <button onclick="toggleFollowFriend('${friend.id}', event)" class="px-5 py-2 rounded-full text-xs font-black transition shadow-lg ${isMutual ? 'bg-white/15 text-white border border-white/20' : 'text-black'}" style="${!isMutual ? 'background: var(--accent-color)' : ''}">
                    ${isMutual ? '✓ Friends (Following Each Other)' : 'Follow Back to Unlock Playlists'}
                </button>
                <button onclick="selectedFriendId = '${friend.id}'; activeProfileFriendId = null; switchMobileTab('chat');" class="w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center">
                    <i class="fa-solid fa-comment-dots text-xs" style="color: var(--accent-color)"></i>
                </button>
            </div>
        </div>

        <!-- Currently Spinning Strip -->
        <div onclick="playTrackById('${nowPlayingTr.id}')" class="albedo-card rounded-2xl p-2.5 mb-5 flex items-center justify-between cursor-pointer">
            <div class="flex items-center space-x-2.5 overflow-hidden">
                <img src="${nowPlayingTr.cover}" class="w-10 h-10 rounded-xl object-cover" alt="">
                <div class="overflow-hidden">
                    <p class="text-[10px] font-black uppercase tracking-wider" style="color: var(--accent-color)">Currently Spinning</p>
                    <p class="text-xs font-extrabold text-white truncate">${nowPlayingTr.title} • ${nowPlayingTr.artist}</p>
                </div>
            </div>
            <span class="px-3 py-1 rounded-full text-[10px] font-black text-black" style="background: var(--accent-color)">Listen</span>
        </div>

        <!-- Friend's Shared Playlists (Unlocked if Mutual, Locked if Not) -->
        <div>
            <div class="flex items-center justify-between mb-2.5">
                <h3 class="text-sm font-black text-white">${friend.name}'s Shared Playlists (${friendPlaylists.length})</h3>
                <span class="text-[10px] text-zinc-400">${isMutual ? 'Unlocked 🔓' : 'Mutuals Only 🔒'}</span>
            </div>

            ${!isMutual ? `
                <div class="albedo-card rounded-3xl p-5 text-center border border-white/15 space-y-3">
                    <div class="w-12 h-12 rounded-full bg-white/10 mx-auto flex items-center justify-center">
                        <i class="fa-solid fa-lock text-lg" style="color: var(--accent-color)"></i>
                    </div>
                    <h4 class="text-sm font-black text-white">Follow Back ${friend.name} to View & Comment</h4>
                    <p class="text-xs text-zinc-400">On Spotmirror, friends' curated playlists and comment threads unlock once you both follow each other.</p>
                    <button onclick="toggleFollowFriend('${friend.id}', event)" class="px-5 py-2.5 rounded-full text-xs font-black text-black shadow-lg" style="background: var(--accent-color)">
                        Follow Back ${friend.name} Now
                    </button>
                </div>
            ` : `
                <div class="space-y-3">
                    ${friendPlaylists.map(pl => {
                        const cCount = getPlaylistCommentCount(pl.id);
                        return `
                            <div onclick="openMobilePlaylistView('${pl.id}')" class="albedo-card rounded-2xl p-3 flex items-center justify-between cursor-pointer border border-white/10">
                                <div class="flex items-center space-x-3 overflow-hidden">
                                    <img src="${pl.cover}" class="w-16 h-16 rounded-xl object-cover flex-shrink-0" alt="">
                                    <div class="overflow-hidden">
                                        <h4 class="text-sm font-black text-white truncate">${pl.name}</h4>
                                        <p class="text-[11px] text-zinc-400 line-clamp-1">${pl.desc || pl.subtitle}</p>
                                        <div class="flex items-center space-x-2 mt-1.5">
                                            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-white">
                                                <i class="fa-regular fa-comment-dots mr-1" style="color: var(--accent-color)"></i>${cCount} Comments
                                            </span>
                                            <span class="text-[10px] text-zinc-400">${pl.trackIds.length} tracks</span>
                                        </div>
                                    </div>
                                </div>
                                <button onclick="event.stopPropagation(); openMobilePlaylistView('${pl.id}', 'comments')" class="px-3 py-1.5 rounded-full text-[10px] font-black text-black flex-shrink-0 ml-2" style="background: var(--accent-color)">
                                    Comment
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            `}
        </div>
    `;
}

// ---------------------------------------------------------------------
// TAB 2: MOBILE SEARCH & GENRE CARDS
// ---------------------------------------------------------------------
function buildMobileSearchHTML(query) {
    const q = (query || '').trim().toLowerCase();
    const matches = q
        ? TRACKS.filter(t => t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q) || t.album.toLowerCase().includes(q))
        : TRACKS;

    return `
        <h1 class="text-2xl font-black text-white mb-3">Search</h1>
        <div class="relative mb-5">
            <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-xs"></i>
            <input id="mob-search-input" type="text" value="${escapeAttr(query)}" oninput="handleMobileSearch(this.value)" placeholder="Artists, songs, lyrics, or friends..." class="w-full bg-white/10 border border-white/10 rounded-2xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-zinc-400 focus:outline-none focus:border-white/30">
        </div>

        <div class="grid grid-cols-2 gap-2.5 mb-6">
            ${PLAYLISTS.slice(0, 4).map(pl => `
                <div onclick="openMobilePlaylistView('${pl.id}')" class="h-20 rounded-2xl p-3 relative overflow-hidden cursor-pointer border border-white/10" style="background: linear-gradient(135deg, rgba(255,30,39,0.35), rgba(20,20,24,0.9))">
                    <p class="text-xs font-black text-white w-2/3 leading-tight">${pl.name}</p>
                    <img src="${pl.cover}" class="w-12 h-12 rounded-lg object-cover rotate-12 absolute -bottom-1 -right-1 shadow-lg" alt="">
                </div>
            `).join('')}
        </div>

        <h3 class="text-sm font-black text-white mb-2.5">Catalog Results</h3>
        <div class="space-y-2">
            ${matches.map((tr, i) => renderMobileTrackRow(tr, i + 1)).join('')}
        </div>
    `;
}

// Escapes a value for use inside an HTML attribute (search text with quotes broke the input)
function escapeAttr(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function handleMobileSearch(val) {
    // Shared by web + mobile. Previously this always wrote into the phone view,
    // so typing in web-mode Search did nothing visible.
    webSearchQuery = val;
    if (platformMode === 'web') {
        renderWebCenterViewport();
    } else {
        const container = document.getElementById('mobile-scroll-view');
        container.innerHTML = buildMobileSearchHTML(val);
    }
    const input = document.getElementById('mob-search-input');
    if (input) {
        input.focus();
        input.setSelectionRange(val.length, val.length);
    }
}

// ---------------------------------------------------------------------
// TAB 3: USER-TO-USER MOBILE CHAT & LIVE JAM ("CHAT & JAM")
// ---------------------------------------------------------------------
// inWeb = true when rendered inside the web right panel (fills the panel);
// otherwise it fills the phone's scroll view.
function buildMobileChatJamHTML(inWeb = false) {
    const friend = FRIENDS.find(f => f.id === selectedFriendId) || FRIENDS[0];
    const msgs = chatThreads[friend.id] || [];
    const isJamming = activeJamFriendId === friend.id;
    const fState = getFriendFollowState(friend.id);
    const friendPl = PLAYLISTS.find(p => p.ownerId === friend.id);

    return `
        <div class="flex flex-col ${inWeb ? 'flex-1 min-h-0' : 'h-full min-h-[380px]'}">
            <!-- Top Header & Live Listening Story Rings -->
            <div class="flex items-center justify-between mb-2">
                <div>
                    <h1 class="text-xl font-black text-white leading-none">Friends & Live Jam</h1>
                    <p class="text-[11px] text-zinc-400 mt-0.5">Mutual follows unlock friend playlists & comments</p>
                </div>
                <button onclick="toggleFriendJam('${friend.id}')" class="px-3 py-1.5 rounded-full text-[11px] font-black transition flex items-center space-x-1.5 ${isJamming ? 'text-black' : 'bg-white/10 text-white'}" style="${isJamming ? 'background: var(--accent-color)' : ''}">
                    <i class="fa-solid fa-tower-broadcast"></i>
                    <span>${isJamming ? 'Synced in Jam' : 'Join Jam'}</span>
                </button>
            </div>

            <!-- Story Rings for Online Friends with Mutual Status Badges -->
            <div class="flex items-center space-x-2.5 overflow-x-auto no-scrollbar py-2 border-b border-white/10">
                ${FRIENDS.map(fr => {
                    const active = fr.id === friend.id;
                    const isMut = getFriendFollowState(fr.id) === 'mutual';
                    return `
                        <div class="flex items-center space-x-2 px-2.5 py-1.5 rounded-2xl transition flex-shrink-0 ${active ? 'bg-white/15 border border-white/20' : 'bg-white/5'}">
                            <div onclick="selectMobileFriend('${fr.id}')" class="flex items-center space-x-2 cursor-pointer">
                                <div class="relative">
                                    <img src="${fr.avatar}" class="w-8 h-8 rounded-full object-cover ring-2" style="--tw-ring-color: ${active ? 'var(--accent-color)' : 'transparent'}" alt="">
                                    <span class="w-2.5 h-2.5 rounded-full absolute -bottom-0.5 -right-0.5 border border-black" style="background: var(--accent-color)"></span>
                                </div>
                                <div class="text-left">
                                    <p class="text-xs font-extrabold text-white leading-tight">${fr.name}</p>
                                    <p class="text-[9px] text-zinc-400">${isMut ? 'Mutual 🤝' : 'Follows you'}</p>
                                </div>
                            </div>
                            ${!isMut ? `
                                <button onclick="toggleFollowFriend('${fr.id}', event)" class="px-2 py-0.5 rounded-full text-[9px] font-black text-black" style="background: var(--accent-color)">
                                    Follow Back
                                </button>
                            ` : `
                                <button onclick="openFriendProfile('${fr.id}')" title="View Friend Playlists" class="text-zinc-300 hover:text-white text-xs px-1">
                                    <i class="fa-solid fa-list" style="color: var(--accent-color)"></i>
                                </button>
                            `}
                        </div>
                    `;
                }).join('')}
            </div>

            <!-- Friend's Shared Playlist & Follow Status Banner -->
            <div class="my-2 px-3 py-2 rounded-xl albedo-card flex items-center justify-between">
                <div onclick="openFriendProfile('${friend.id}')" class="flex items-center space-x-2 overflow-hidden cursor-pointer">
                    <img src="${friend.avatar}" class="w-6 h-6 rounded-full object-cover" alt="">
                    <span class="text-[11px] text-zinc-200 truncate">
                        ${fState === 'mutual'
                            ? `<strong>${friend.name}'s Playlists Unlocked:</strong> ${friendPl ? friendPl.name : 'View Profile'}`
                            : `<strong>${friend.name}</strong> follows you • Follow back to see playlists`}
                    </span>
                </div>
                ${fState === 'mutual' && friendPl ? `
                    <button onclick="openMobilePlaylistView('${friendPl.id}', 'comments')" class="text-[10px] font-black uppercase ml-2 px-2.5 py-1 rounded-full text-black flex-shrink-0" style="background: var(--accent-color)">
                        Comment (${getPlaylistCommentCount(friendPl.id)})
                    </button>
                ` : `
                    <button onclick="toggleFollowFriend('${friend.id}', event)" class="text-[10px] font-black uppercase ml-2 px-2.5 py-1 rounded-full text-black flex-shrink-0" style="background: var(--accent-color)">
                        Follow Back
                    </button>
                `}
            </div>

            <!-- Messages Thread -->
            <div id="mob-chat-box" class="flex-1 overflow-y-auto no-scrollbar space-y-2.5 py-2 pr-1">
                ${msgs.map(m => renderMobileChatBubble(m, friend)).join('')}
            </div>

            <!-- Quick Share Current Track + Message Input Bar -->
            <div class="pt-2 border-t border-white/10 space-y-2">
                <div class="flex items-center justify-between">
                    <button onclick="shareCurrentTrackToChat()" class="text-[11px] font-bold flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-white/10 text-white">
                        <i class="fa-solid fa-music" style="color: var(--accent-color)"></i>
                        <span class="truncate max-w-[200px]">Drop "${currentTrack.title}" in chat</span>
                    </button>
                    ${IS_DEMO ? `<button onclick="simulateIncomingFriendPing()" class="text-[10px] text-zinc-400 underline">Simulate Reply</button>` : ''}
                </div>
                <form onsubmit="sendMobileChatMessage(event)" class="flex items-center space-x-2">
                    <input id="mob-chat-input" type="text" placeholder="Message ${friend.name}..." class="flex-1 bg-white/10 border border-white/15 rounded-full px-4 py-2 text-xs text-white placeholder-zinc-400 focus:outline-none">
                    <button type="submit" class="w-9 h-9 rounded-full text-black flex items-center justify-center flex-shrink-0 shadow-lg" style="background: var(--accent-color)">
                        <i class="fa-solid fa-paper-plane text-xs"></i>
                    </button>
                </form>
            </div>
        </div>
    `;
}

function renderMobileChatBubble(m, friend) {
    const isMe = m.from === 'me';
    const sharedTr = m.trackId ? TRACKS.find(t => t.id === m.trackId) : null;
    return `
        <div class="flex flex-col ${isMe ? 'items-end' : 'items-start'}">
            <div class="max-w-[85%] rounded-2xl px-3.5 py-2 text-xs space-y-2 ${isMe ? 'text-black font-semibold rounded-br-xs' : 'albedo-card text-white rounded-bl-xs'}" style="${isMe ? 'background: var(--accent-color)' : ''}">
                ${m.text ? `<p>${m.text}</p>` : ''}
                ${sharedTr ? `
                    <div onclick="playTrackById('${sharedTr.id}')" class="flex items-center space-x-2.5 p-2 rounded-xl bg-black/85 text-white cursor-pointer border border-white/10">
                        <img src="${sharedTr.cover}" class="w-10 h-10 rounded-lg object-cover flex-shrink-0" alt="">
                        <div class="overflow-hidden flex-1">
                            <p class="text-xs font-extrabold truncate">${sharedTr.title}</p>
                            <p class="text-[10px] text-zinc-400 truncate">${sharedTr.artist}</p>
                        </div>
                        <div class="w-7 h-7 rounded-full text-black flex items-center justify-center flex-shrink-0" style="background: var(--accent-color)">
                            <i class="fa-solid fa-play text-[10px] ml-0.5"></i>
                        </div>
                    </div>
                ` : ''}
            </div>
            <span class="text-[9px] text-zinc-500 mt-0.5 px-1">${isMe ? 'You' : friend.name} • ${m.time}</span>
        </div>
    `;
}

function selectMobileFriend(id) {
    selectedFriendId = id;
    renderAllViews();
}

function sendMobileChatMessage(e) {
    e.preventDefault();
    const input = document.getElementById('mob-chat-input');
    if (!input || !input.value.trim()) return;
    const text = input.value.trim();
    if (!chatThreads[selectedFriendId]) chatThreads[selectedFriendId] = [];
    chatThreads[selectedFriendId].push({ from: 'me', text, time: 'Just now' });
    localStorage.setItem('sm_mob_chats', JSON.stringify(chatThreads));
    input.value = '';
    renderAllViews();
    scrollToBottomOfChat();

    // Friend replies & triggers Dynamic Island live toast
    const friend = FRIENDS.find(f => f.id === selectedFriendId) || FRIENDS[0];
    setTimeout(() => {
        const reply = `100%! Streaming "${currentTrack.title}" in Albedo lossless right now 🔥`;
        chatThreads[friend.id].push({ from: 'them', text: reply, time: 'Just now' });
        localStorage.setItem('sm_mob_chats', JSON.stringify(chatThreads));
        triggerIslandNotification(friend, reply);
        renderAllViews();
        scrollToBottomOfChat();
    }, 1200);
}

function shareCurrentTrackToChat() {
    shareTrackToActiveFriend(currentTrack.id);
}

function shareTrackToActiveFriend(trackId) {
    const tr = TRACKS.find(t => t.id === trackId) || currentTrack;
    const friend = FRIENDS.find(f => f.id === selectedFriendId) || FRIENDS[0];
    if (!chatThreads[friend.id]) chatThreads[friend.id] = [];
    chatThreads[friend.id].push({
        from: 'me',
        trackId: tr.id,
        text: `Listen to "${tr.title}" by ${tr.artist}`,
        time: 'Just now'
    });
    localStorage.setItem('sm_mob_chats', JSON.stringify(chatThreads));
    triggerIslandNotification(friend, `You shared "${tr.title}" to ${friend.name}`);
    renderAllViews();
    scrollToBottomOfChat();
}

function toggleFriendJam(friendId) {
    const friend = FRIENDS.find(f => f.id === friendId);
    if (!friend) return;
    if (activeJamFriendId === friendId) {
        activeJamFriendId = null;
    } else {
        activeJamFriendId = friendId;
        playTrackById(friend.trackId);
        triggerIslandNotification(friend, `Synced Live Jam with ${friend.name} 🎧`);
    }
    renderAllViews();
}

function scrollToBottomOfChat() {
    const box = document.getElementById('mob-chat-box');
    if (box) box.scrollTop = box.scrollHeight;
}

// ---------------------------------------------------------------------
// TAB 4: YOUR LIBRARY (SPOTIFY × APPLE MUSIC COLLECTION)
// ---------------------------------------------------------------------
function buildMobileLibraryHTML() {
    const likedTracks = likedIds.map(id => TRACKS.find(t => t.id === id)).filter(Boolean);
    const filteredPlaylists = PLAYLISTS.filter(pl => {
        if (libraryFilter === 'Friends') return pl.ownerId && pl.ownerId !== 'me';
        if (libraryFilter === 'Mine') return !pl.ownerId || pl.ownerId === 'me';
        return true;
    });

    return `
        <div class="flex items-center justify-between mb-3">
            <h1 class="text-2xl font-black text-white">Your Library</h1>
            <div class="flex items-center gap-2">
                <span class="text-xs font-bold px-2.5 py-1 rounded-full text-black" style="background: var(--accent-color)">${likedTracks.length} Liked</span>
                <button onclick="openCreatePlaylistModal()" title="New Playlist" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center">
                    <i class="fa-solid fa-plus text-xs"></i>
                </button>
            </div>
        </div>

        <!-- Library Filter Pills: All | Friends' Mixes | My Vault -->
        <div class="flex items-center space-x-2 mb-4">
            ${[
                { id: 'All', label: 'All Playlists' },
                { id: 'Friends', label: "Friends' Mixes 🤝" },
                { id: 'Mine', label: 'My Vault' }
            ].map(tab => `
                <button onclick="libraryFilter = '${tab.id}'; renderActiveMobileTab();" class="px-3 py-1.5 rounded-full text-xs font-bold transition ${libraryFilter === tab.id ? 'text-black' : 'bg-white/10 text-white'}" style="${libraryFilter === tab.id ? 'background: var(--accent-color)' : ''}">
                    ${tab.label}
                </button>
            `).join('')}
        </div>

        <div class="space-y-2.5 mb-6">
            ${filteredPlaylists.map(pl => {
                const owner = FRIENDS.find(f => f.id === pl.ownerId);
                const isLocked = owner && getFriendFollowState(owner.id) !== 'mutual';
                const cCount = getPlaylistCommentCount(pl.id);
                return `
                    <div onclick="openMobilePlaylistView('${pl.id}')" class="albedo-card rounded-2xl p-2.5 flex items-center justify-between cursor-pointer">
                        <div class="flex items-center space-x-3 overflow-hidden">
                            <div class="relative w-14 h-14 flex-shrink-0">
                                <img src="${pl.cover}" class="w-14 h-14 rounded-xl object-cover ${isLocked ? 'blur-[2px] opacity-60' : ''}" alt="">
                                ${owner ? `<img src="${owner.avatar}" class="w-5 h-5 rounded-full object-cover border border-black absolute -bottom-1 -right-1" alt="">` : ''}
                            </div>
                            <div class="overflow-hidden">
                                <div class="flex items-center space-x-1.5">
                                    <h3 class="text-sm font-extrabold text-white truncate">${pl.name}</h3>
                                    ${owner ? `<span class="text-[9px] px-1.5 py-0.2 rounded bg-white/10 text-zinc-300 font-bold">${owner.name}</span>` : ''}
                                </div>
                                <p class="text-xs text-zinc-400 truncate">${pl.desc || pl.subtitle}</p>
                                <p class="text-[10px] mt-0.5" style="color: var(--accent-color)">
                                    ${isLocked ? '🔒 Follow back ' + owner.name + ' to unlock' : `💬 ${cCount} friend comments • Tap to view`}
                                </p>
                            </div>
                        </div>
                        ${isLocked ? `
                            <button onclick="toggleFollowFriend('${owner.id}', event)" class="px-3 py-1.5 rounded-full text-[10px] font-black text-black flex-shrink-0 ml-2" style="background: var(--accent-color)">
                                Follow Back
                            </button>
                        ` : `
                            <i class="fa-solid fa-chevron-right text-xs text-zinc-500 pr-2"></i>
                        `}
                    </div>
                `;
            }).join('')}
        </div>

        <h2 class="text-base font-black text-white mb-2.5">Saved Albedo Songs</h2>
        <div class="space-y-2">
            ${likedTracks.map((tr, i) => renderMobileTrackRow(tr, i + 1)).join('')}
        </div>
    `;
}

// ---------------------------------------------------------------------
// TAB 5: ALBEDO STUDIO (MOBILE THEME, ACCENT & WALLPAPER CUSTOMIZER)
// ---------------------------------------------------------------------
function buildMobileAlbedoStudioHTML() {
    return `
        <div class="space-y-5">
            <div>
                <span class="text-[10px] font-black uppercase tracking-widest" style="color: var(--accent-color)">Personalization Engine</span>
                <h1 class="text-2xl font-black text-white">Albedo Theme Studio</h1>
                <p class="text-xs text-zinc-400">Customize your Spotmirror Mobile accent, wallpaper, and frosted glass</p>
            </div>

            <!-- 1. Accent Color Swatches -->
            <div class="albedo-card rounded-2xl p-3.5 space-y-3">
                <label class="text-xs font-extrabold text-white block">1. Accent Color (Dynamic Island, Logo & Controls)</label>
                <div class="grid grid-cols-2 gap-2">
                    ${THEME_PRESETS.map(t => `
                        <button onclick="applyThemePreset('${t.id}', true)" class="flex items-center space-x-2.5 p-2 rounded-xl bg-black/50 border ${currentThemeId === t.id ? 'border-white' : 'border-white/10'} text-left">
                            <span class="w-5 h-5 rounded-full flex-shrink-0" style="background: ${t.color}"></span>
                            <span class="text-xs font-bold text-white truncate">${t.name}</span>
                        </button>
                    `).join('')}
                </div>
            </div>

            <!-- 2. Mobile Wallpaper Presets -->
            <div class="albedo-card rounded-2xl p-3.5 space-y-3">
                <label class="text-xs font-extrabold text-white block">2. Mobile Wallpaper Backdrop</label>
                <div class="grid grid-cols-2 gap-2">
                    ${WALLPAPER_PRESETS.map(w => `
                        <button onclick="applyWallpaperPreset('${w.id}', true)" class="h-16 rounded-xl overflow-hidden relative border ${currentWallpaperId === w.id ? 'border-white' : 'border-white/10'} text-left p-2 flex items-end" style="${w.url ? `background-image: linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.75)), url('${w.url}'); background-size: cover;` : `background: ${w.css}`}">
                            <span class="text-[11px] font-extrabold text-white">${w.name}</span>
                        </button>
                    `).join('')}
                </div>
                <div class="flex space-x-2 pt-1">
                    <input id="mob-custom-wp" type="text" placeholder="Paste custom wallpaper URL..." class="flex-1 bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none">
                    <button onclick="applyCustomMobileWallpaper()" class="px-3.5 py-2 rounded-xl text-xs font-black text-black" style="background: var(--accent-color)">Set</button>
                </div>
            </div>

            <!-- 3. Frosted Glass Card Opacity Slider -->
            <div class="albedo-card rounded-2xl p-3.5 space-y-2">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-extrabold text-white">3. Frosted Card Glass Opacity</span>
                    <span id="mob-opacity-label" class="text-xs font-mono" style="color: var(--accent-color)">${Math.round(cardOpacity * 100)}%</span>
                </div>
                <input type="range" min="0.4" max="0.95" step="0.02" value="${cardOpacity}" oninput="setCardOpacity(this.value, true)" class="w-full accent-white cursor-pointer">
            </div>
        </div>
    `;
}

function applyThemePreset(id, reRender = true) {
    const t = THEME_PRESETS.find(x => x.id === id) || THEME_PRESETS[0];
    currentThemeId = t.id;
    document.documentElement.style.setProperty('--accent-color', t.color);
    document.documentElement.style.setProperty('--accent-hover', t.hover);
    document.documentElement.style.setProperty('--accent-glow', t.glow);
    localStorage.setItem('sm_mob_theme', t.id);
    if (reRender) {
        renderAllViews();
        syncAllPlayerUI();
        switchPlatformMode(platformMode);
    }
}

function applyWallpaperPreset(id, reRender = true) {
    const w = WALLPAPER_PRESETS.find(x => x.id === id) || WALLPAPER_PRESETS[0];
    currentWallpaperId = w.id;
    const layer = document.getElementById('mobile-wallpaper-layer');
    const webLayer = document.getElementById('web-wallpaper-layer');
    const bgVal = w.url
        ? `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.82)), url('${w.url}')`
        : w.css;
    if (layer) layer.style.backgroundImage = bgVal;
    if (webLayer) webLayer.style.backgroundImage = bgVal;
    localStorage.setItem('sm_mob_wp', w.id);
    if (reRender) renderAllViews();
}

function applyCustomMobileWallpaper() {
    const input = document.getElementById('mob-custom-wp');
    if (!input || !input.value.trim()) return;
    const url = input.value.trim();
    const bgVal = `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.82)), url('${url}')`;
    const layer = document.getElementById('mobile-wallpaper-layer');
    const webLayer = document.getElementById('web-wallpaper-layer');
    if (layer) layer.style.backgroundImage = bgVal;
    if (webLayer) webLayer.style.backgroundImage = bgVal;
}

function setCardOpacity(val, save = true) {
    cardOpacity = parseFloat(val);
    document.documentElement.style.setProperty('--card-opacity', cardOpacity);
    const lbl = document.getElementById('mob-opacity-label');
    if (lbl) lbl.textContent = `${Math.round(cardOpacity * 100)}%`;
    if (save) localStorage.setItem('sm_mob_opacity', cardOpacity);
}
