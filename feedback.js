// =====================================================================
// 3B. COLLABORATIVE VIEWS, CO-EDITING & JSON SNAPSHOT EXPORT ENGINE
// =====================================================================
function updateFeedbackBadge() {
    const badge = document.getElementById('feedback-count-badge');
    if (badge) badge.textContent = reviewerFeedbackList.length;
}

function toggleFeedbackDrawer(open) {
    const drawer = document.getElementById('feedback-studio-drawer');
    if (!drawer) return;
    if (open) {
        drawer.classList.remove('hidden');
        drawer.classList.add('flex');
        renderFeedbackDrawer();
    } else {
        drawer.classList.add('hidden');
        drawer.classList.remove('flex');
    }
}

function switchFeedbackTab(tab) {
    activeFeedbackTab = tab;
    ['views', 'editor', 'export'].forEach(t => {
        const btn = document.getElementById(`fbtab-${t}`);
        if (!btn) return;
        if (t === tab) {
            btn.style.background = 'var(--accent-color)';
            btn.className = 'py-2 rounded-xl text-xs font-black text-black shadow transition';
        } else {
            btn.style.background = '';
            btn.className = 'py-2 rounded-xl text-xs font-black text-zinc-400 hover:text-white transition';
        }
    });
    renderFeedbackDrawer();
}

function renderFeedbackDrawer() {
    const body = document.getElementById('feedback-drawer-body');
    if (!body) return;

    if (activeFeedbackTab === 'views') {
        body.innerHTML = `
            <!-- Submit New View / Amendment Form -->
            <form onsubmit="submitReviewerFeedback(event)" class="albedo-card rounded-2xl p-4 space-y-3 border border-white/15">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-black text-white">Post Your View or Amendment Request</span>
                    <span class="text-[10px] px-2 py-0.5 rounded bg-white/10 text-zinc-300 font-bold">Public Review Wall</span>
                </div>
                <div class="grid grid-cols-3 gap-2">
                    <input id="fb-author" type="text" required placeholder="Your Name / Role" class="bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none">
                    <select id="fb-platform" class="bg-black/60 border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none">
                        <option value="All Platforms">All Platforms</option>
                        <option value="Web Desktop">Web Desktop</option>
                        <option value="iOS + Dynamic Island">iOS + Dynamic Island</option>
                        <option value="Android 15">Android 15</option>
                    </select>
                    <select id="fb-category" class="bg-black/60 border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none">
                        <option value="Feature Amendment">Feature Amendment</option>
                        <option value="UI / UX Feedback">UI / UX Feedback</option>
                        <option value="Bug / Polish">Bug / Polish</option>
                        <option value="Backend Prep">Backend Prep</option>
                    </select>
                </div>
                <div class="flex space-x-2">
                    <input id="fb-text" type="text" required placeholder="Share what you think, what to tweak, or what to build next..." class="flex-1 bg-black/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none">
                    <button type="submit" class="px-4 py-2 rounded-xl text-xs font-black text-black flex-shrink-0 shadow-lg" style="background: var(--accent-color)">
                        Post View
                    </button>
                </div>
            </form>

            <!-- Feedback Cards List -->
            <div class="space-y-2.5">
                ${reviewerFeedbackList.map(item => `
                    <div class="albedo-card rounded-2xl p-3.5 border border-white/10 space-y-2">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center space-x-2">
                                <span class="text-xs font-extrabold text-white">${item.author}</span>
                                <span class="text-[9px] font-black px-2 py-0.5 rounded text-black" style="background: var(--accent-color)">${item.platform}</span>
                                <span class="text-[10px] px-2 py-0.5 rounded bg-white/10 text-zinc-300 font-semibold">${item.category}</span>
                            </div>
                            <span class="text-[10px] text-zinc-500">${item.time}</span>
                        </div>
                        <p class="text-xs text-zinc-200 leading-relaxed">${item.text}</p>
                        <div class="flex items-center justify-between pt-1">
                            <div class="flex items-center space-x-2">
                                <button onclick="upvoteFeedbackItem('${item.id}')" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white flex items-center space-x-1">
                                    <i class="fa-solid fa-arrow-up text-[10px]" style="color: var(--accent-color)"></i>
                                    <span>Upvote (${item.votes})</span>
                                </button>
                                <button onclick="cycleFeedbackStatus('${item.id}')" class="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-bold text-zinc-300">
                                    Status: <strong class="text-white">${item.status}</strong>
                                </button>
                            </div>
                            <button onclick="deleteFeedbackItem('${item.id}')" class="text-[10px] text-zinc-500 hover:text-red-400">Remove</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        return;
    }

    if (activeFeedbackTab === 'editor') {
        body.innerHTML = `
            <!-- Add New Custom Track to Prototype -->
            <form onsubmit="addCustomCatalogTrack(event)" class="albedo-card rounded-2xl p-4 space-y-3 border border-white/15">
                <span class="text-xs font-black text-white block">Add or Edit Songs in Live Catalog</span>
                <div class="grid grid-cols-2 gap-2">
                    <input id="edit-tr-title" type="text" required placeholder="Song Title" class="bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white">
                    <input id="edit-tr-artist" type="text" required placeholder="Artist Name" class="bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white">
                </div>
                <div class="grid grid-cols-2 gap-2">
                    <input id="edit-tr-album" type="text" placeholder="Album Name" class="bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white">
                    <input id="edit-tr-cover" type="text" placeholder="Cover Image URL (optional)" class="bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white">
                </div>
                <button type="submit" class="w-full py-2 rounded-xl text-xs font-black text-black shadow" style="background: var(--accent-color)">
                    + Add Song to Web, iOS & Android Catalog
                </button>
            </form>

            <!-- Inline Editable Existing Catalog -->
            <div class="space-y-2">
                <span class="text-[11px] font-bold text-zinc-400 block">Click any song title or artist below to rename it live across the entire prototype:</span>
                ${TRACKS.map(tr => `
                    <div class="albedo-card rounded-xl p-2.5 flex items-center justify-between gap-2">
                        <img src="${tr.cover}" class="w-10 h-10 rounded-lg object-cover flex-shrink-0" alt="">
                        <div class="flex-1 grid grid-cols-2 gap-1.5">
                            <input type="text" value="${tr.title}" onchange="inlineUpdateTrack('${tr.id}', 'title', this.value)" class="bg-black/50 border border-white/10 rounded-lg px-2 py-1 text-xs font-bold text-white">
                            <input type="text" value="${tr.artist}" onchange="inlineUpdateTrack('${tr.id}', 'artist', this.value)" class="bg-black/50 border border-white/10 rounded-lg px-2 py-1 text-xs text-zinc-300">
                        </div>
                        <button onclick="playTrackById('${tr.id}')" class="px-2.5 py-1.5 rounded-lg text-[10px] font-black text-black" style="background: var(--accent-color)">Test</button>
                    </div>
                `).join('')}
            </div>
        `;
        return;
    }

    // Tab 3: Share / Export / Import Prototype JSON File
    const snapshot = buildPrototypeSnapshotObject();
    const jsonStr = JSON.stringify(snapshot, null, 2);

    body.innerHTML = `
        <div class="albedo-card rounded-2xl p-4 space-y-3 border border-white/15">
            <div class="flex items-center justify-between">
                <div>
                    <h3 class="text-xs font-black text-white">Shareable Prototype State File (.JSON)</h3>
                    <p class="text-[11px] text-zinc-400">Copy or download this JSON file so collaborators can load your exact playlists, themes, and review comments.</p>
                </div>
                <button onclick="copySnapshotJsonToClipboard()" id="copy-json-btn" class="px-3 py-1.5 rounded-xl text-xs font-black text-black" style="background: var(--accent-color)">
                    Copy JSON
                </button>
            </div>
            <textarea id="proto-json-textarea" class="w-full h-60 bg-black/80 border border-white/15 rounded-xl p-3 text-[11px] font-mono text-zinc-200 focus:outline-none">${jsonStr}</textarea>
            <div class="flex items-center justify-between pt-1">
                <button onclick="applyImportedSnapshotFromTextarea()" class="px-4 py-2 rounded-xl text-xs font-extrabold bg-white/15 hover:bg-white/25 text-white">
                    Apply Edited JSON to Prototype
                </button>
                <button onclick="resetPrototypeToFactoryDefaults()" class="text-xs text-red-400 hover:underline">
                    Reset to Default State
                </button>
            </div>
        </div>
    `;
}

function submitReviewerFeedback(e) {
    e.preventDefault();
    const author = document.getElementById('fb-author').value.trim() || 'Collaborator';
    const platform = document.getElementById('fb-platform').value;
    const category = document.getElementById('fb-category').value;
    const text = document.getElementById('fb-text').value.trim();
    if (!text) return;

    reviewerFeedbackList.unshift({
        id: 'fb-' + Date.now(),
        author,
        platform,
        category,
        text,
        votes: 1,
        status: 'Open Idea',
        time: 'Just now'
    });
    localStorage.setItem('sm_proto_feedback', JSON.stringify(reviewerFeedbackList));
    updateFeedbackBadge();
    renderFeedbackDrawer();
}

function upvoteFeedbackItem(id) {
    const item = reviewerFeedbackList.find(x => x.id === id);
    if (!item) return;
    item.votes = (item.votes || 0) + 1;
    localStorage.setItem('sm_proto_feedback', JSON.stringify(reviewerFeedbackList));
    renderFeedbackDrawer();
}

function cycleFeedbackStatus(id) {
    const order = ['Open Idea', 'In Review', 'Approved', 'Shipped'];
    const item = reviewerFeedbackList.find(x => x.id === id);
    if (!item) return;
    const nextIdx = (order.indexOf(item.status) + 1) % order.length;
    item.status = order[nextIdx];
    localStorage.setItem('sm_proto_feedback', JSON.stringify(reviewerFeedbackList));
    renderFeedbackDrawer();
}

function deleteFeedbackItem(id) {
    reviewerFeedbackList = reviewerFeedbackList.filter(x => x.id !== id);
    localStorage.setItem('sm_proto_feedback', JSON.stringify(reviewerFeedbackList));
    updateFeedbackBadge();
    renderFeedbackDrawer();
}

function inlineUpdateTrack(trackId, field, val) {
    const tr = TRACKS.find(t => t.id === trackId);
    if (!tr) return;
    tr[field] = val;
    syncAllPlayerUI();
    renderAllViews();
}

function addCustomCatalogTrack(e) {
    e.preventDefault();
    const title = document.getElementById('edit-tr-title').value.trim();
    const artist = document.getElementById('edit-tr-artist').value.trim();
    const album = document.getElementById('edit-tr-album').value.trim() || 'Albedo Sessions';
    const cover = document.getElementById('edit-tr-cover').value.trim() || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80';
    if (!title || !artist) return;

    const newTr = {
        id: 'tr-custom-' + Date.now(),
        title,
        artist,
        album,
        duration: '3:30',
        durationSec: 210,
        bpm: 96,
        cover,
        streamUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        lyrics: [
            { t: 0, text: `♪ ${title} — ${artist} ♪` },
            { t: 15, text: 'Added live via Spotmirror Co-Edit Studio' }
        ]
    };
    TRACKS.unshift(newTr);
    queue.unshift(newTr);
    PLAYLISTS[0].trackIds.unshift(newTr.id);
    renderFeedbackDrawer();
    renderAllViews();
}

function buildPrototypeSnapshotObject() {
    return {
        project: 'Spotmirror Unified Prototype (Web + iOS + Android)',
        updatedAt: new Date().toISOString(),
        theme: { currentThemeId, currentWallpaperId, cardOpacity, platformMode },
        reviewerFeedbackList,
        friendFollowStates,
        playlistComments,
        customPlaylists: JSON.parse(localStorage.getItem('sm_custom_playlists') || '[]')
    };
}

function copySnapshotJsonToClipboard() {
    const area = document.getElementById('proto-json-textarea');
    if (!area) return;
    area.select();
    document.execCommand('copy');
    const btn = document.getElementById('copy-json-btn');
    if (btn) btn.textContent = 'Copied!';
}

function exportPrototypeSnapshotFile() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(buildPrototypeSnapshotObject(), null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", "spotmirror-prototype-views.json");
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
}

function applyImportedSnapshotFromTextarea() {
    const area = document.getElementById('proto-json-textarea');
    if (!area) return;
    try {
        const parsed = JSON.parse(area.value);
        if (parsed.reviewerFeedbackList) {
            reviewerFeedbackList = parsed.reviewerFeedbackList;
            localStorage.setItem('sm_proto_feedback', JSON.stringify(reviewerFeedbackList));
        }
        if (parsed.friendFollowStates) {
            friendFollowStates = parsed.friendFollowStates;
            localStorage.setItem('sm_mob_follows', JSON.stringify(friendFollowStates));
        }
        if (parsed.playlistComments) {
            playlistComments = parsed.playlistComments;
            localStorage.setItem('sm_mob_pl_comments', JSON.stringify(playlistComments));
        }
        if (parsed.theme) {
            applyThemePreset(parsed.theme.currentThemeId || 'albedo', false);
            applyWallpaperPreset(parsed.theme.currentWallpaperId || 'obsidian', false);
        }
        updateFeedbackBadge();
        renderFeedbackDrawer();
        renderAllViews();
    } catch (err) {}
}

function resetPrototypeToFactoryDefaults() {
    localStorage.clear();
    location.reload();
}
