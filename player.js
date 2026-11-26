// =====================================================================
// 6. FULL-SCREEN APPLE MUSIC NOW PLAYING & TIME-SYNCED LIVE LYRICS
// =====================================================================
function openFullNowPlayingSheet() {
    const sheet = document.getElementById('apple-nowplaying-sheet');
    sheet.classList.remove('sheet-closed');
    sheet.classList.add('sheet-open');
    renderLyricsAndQueueInSheet();
}

function closeFullNowPlayingSheet() {
    const sheet = document.getElementById('apple-nowplaying-sheet');
    sheet.classList.remove('sheet-open');
    sheet.classList.add('sheet-closed');
}

function setNowPlayingSubStage(stage) {
    if (currentNowPlayingSubStage === stage && stage !== 'art') {
        currentNowPlayingSubStage = 'art';
    } else {
        currentNowPlayingSubStage = stage;
    }

    const artEl = document.getElementById('np-stage-art');
    const lyrEl = document.getElementById('np-stage-lyrics');
    const qEl = document.getElementById('np-stage-queue');

    artEl.classList.add('hidden');
    lyrEl.classList.add('hidden');
    lyrEl.classList.remove('flex');
    qEl.classList.add('hidden');
    qEl.classList.remove('flex');

    if (currentNowPlayingSubStage === 'lyrics') {
        lyrEl.classList.remove('hidden');
        lyrEl.classList.add('flex');
    } else if (currentNowPlayingSubStage === 'queue') {
        qEl.classList.remove('hidden');
        qEl.classList.add('flex');
    } else {
        artEl.classList.remove('hidden');
    }
    renderLyricsAndQueueInSheet();
}

function renderLyricsAndQueueInSheet() {
    const lyrContainer = document.getElementById('np-stage-lyrics');
    const qContainer = document.getElementById('np-stage-queue');

    if (lyrContainer) {
        const lines = currentTrack.lyrics || [];
        lyrContainer.innerHTML = `
            <div class="flex items-center justify-between mb-1">
                <span class="text-[10px] font-black uppercase tracking-widest" style="color: var(--accent-color)">Apple Music Synced Lyrics • Tap Line to Seek</span>
                <button onclick="setNowPlayingSubStage('art')" class="text-xs text-white/60">Hide</button>
            </div>
            ${lines.map((l, idx) => `
                <p id="lyric-line-${idx}" onclick="seekToSeconds(${l.t})" class="lyric-line lyric-inactive text-xl font-black leading-snug cursor-pointer">
                    ${l.text}
                </p>
            `).join('')}
        `;
    }

    if (qContainer) {
        qContainer.innerHTML = `
            <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-black uppercase tracking-wider text-white">Up Next in Queue</span>
                <button onclick="setNowPlayingSubStage('art')" class="text-xs text-white/60">Show Artwork</button>
            </div>
            ${queue.map(tr => `
                <div onclick="playTrackById('${tr.id}')" class="flex items-center justify-between p-2 rounded-xl bg-white/10 cursor-pointer">
                    <div class="flex items-center space-x-2.5 overflow-hidden">
                        <img src="${tr.cover}" class="w-10 h-10 rounded-lg object-cover" alt="">
                        <div class="overflow-hidden">
                            <p class="text-xs font-bold text-white truncate">${tr.title}</p>
                            <p class="text-[10px] text-zinc-300 truncate">${tr.artist}</p>
                        </div>
                    </div>
                    <i class="fa-solid fa-play text-xs" style="color: var(--accent-color)"></i>
                </div>
            `).join('')}
        `;
    }
}

function highlightActiveLyric(curSec) {
    const lines = currentTrack.lyrics || [];
    let activeIdx = 0;
    for (let i = 0; i < lines.length; i++) {
        if (curSec >= lines[i].t) activeIdx = i;
    }
    lines.forEach((_, idx) => {
        // Phone sheet lyrics + web right-panel lyrics
        [`lyric-line-${idx}`, `web-lyric-line-${idx}`].forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            if (idx === activeIdx) {
                el.classList.add('lyric-active');
                el.classList.remove('lyric-inactive');
            } else {
                el.classList.remove('lyric-active');
                el.classList.add('lyric-inactive');
            }
        });
    });
}

// =====================================================================
// 7. HYBRID AUDIO ENGINE & NATIVE OS MEDIA SESSION
// =====================================================================
function setupAudioEvents() {
    audio.addEventListener('timeupdate', () => {
        if (!usingSynthFallback && audio.duration > 0) {
            const pct = (audio.currentTime / audio.duration) * 100;
            updateProgressUI(pct, audio.currentTime, audio.duration);
        }
    });
    audio.addEventListener('ended', () => nextTrack());
    audio.addEventListener('error', () => startSynthFallback(true));
}

function setupMediaSessionBridge() {
    if ('mediaSession' in navigator) {
        try {
            navigator.mediaSession.setActionHandler('play', () => { if (!isPlaying) togglePlay(); });
            navigator.mediaSession.setActionHandler('pause', () => { if (isPlaying) togglePlay(); });
            navigator.mediaSession.setActionHandler('previoustrack', () => prevTrack());
            navigator.mediaSession.setActionHandler('nexttrack', () => nextTrack());
        } catch (e) {}
    }
}

function updateNativeMediaMetadata() {
    if ('mediaSession' in navigator && window.MediaMetadata) {
        navigator.mediaSession.metadata = new MediaMetadata({
            title: currentTrack.title,
            artist: currentTrack.artist,
            album: currentTrack.album,
            artwork: [{ src: currentTrack.cover, sizes: '512x512', type: 'image/jpeg' }]
        });
    }
}

function playTrackById(id) {
    const tr = TRACKS.find(t => t.id === id);
    if (!tr) return;
    if (currentTrack.id === tr.id) {
        togglePlay();
        return;
    }
    currentTrack = tr;
    startCurrentTrackPlayback();
}

function startCurrentTrackPlayback() {
    stopSynthFallback();
    usingSynthFallback = false;
    isPlaying = true;
    audio.src = currentTrack.streamUrl;
    audio.play().catch(() => startSynthFallback(true));

    updateNativeMediaMetadata();
    renderLyricsAndQueueInSheet();
    syncAllPlayerUI();
    renderAllViews();
}

function togglePlay() {
    if (isPlaying) {
        isPlaying = false;
        audio.pause();
        stopSynthFallback();
    } else {
        isPlaying = true;
        if (usingSynthFallback) {
            startSynthFallback(false);
        } else {
            if (!audio.src) audio.src = currentTrack.streamUrl;
            audio.play().catch(() => startSynthFallback(false));
        }
    }
    syncAllPlayerUI();
    renderAllViews();
}

function nextTrack() {
    const idx = queue.findIndex(t => t.id === currentTrack.id);
    if (isShuffle) {
        currentTrack = queue[Math.floor(Math.random() * queue.length)];
    } else {
        currentTrack = queue[(idx + 1) % queue.length] || TRACKS[0];
    }
    startCurrentTrackPlayback();
}

function prevTrack() {
    const idx = queue.findIndex(t => t.id === currentTrack.id);
    currentTrack = queue[(idx - 1 + queue.length) % queue.length] || TRACKS[0];
    startCurrentTrackPlayback();
}

// Procedural Web Audio API R&B / Synth Beat Fallback (Guarantees 100% Audio)
function startSynthFallback(reset = true) {
    stopSynthFallback();
    usingSynthFallback = true;
    if (reset) synthCurrentSec = 0;

    try {
        if (!audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            audioCtx = new AudioContext();
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const bpm = currentTrack.bpm || 92;
        const stepMs = (60 / bpm / 2) * 1000;
        let step = 0;
        const roots = [220, 196, 174.61, 164.81];

        synthInterval = setInterval(() => {
            if (!isPlaying) return;
            const now = audioCtx.currentTime;
            if (step % 8 === 0 || step % 8 === 3 || step % 8 === 4) {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.frequency.setValueAtTime(120, now);
                osc.frequency.exponentialRampToValueAtTime(36, now + 0.14);
                gain.gain.setValueAtTime(0.35, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now);
                osc.stop(now + 0.19);
            }
            if (step % 4 === 0) {
                const r = roots[Math.floor((step / 4) % roots.length)];
                [r, r * 1.25, r * 1.5].forEach(f => {
                    const osc = audioCtx.createOscillator();
                    const gain = audioCtx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(f, now);
                    gain.gain.setValueAtTime(0.06, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
                    osc.connect(gain);
                    gain.connect(audioCtx.destination);
                    osc.start(now);
                    osc.stop(now + 0.65);
                });
            }
            step++;
        }, stepMs);

        synthProgressInterval = setInterval(() => {
            if (!isPlaying) return;
            synthCurrentSec += 0.25;
            const total = currentTrack.durationSec || 220;
            if (synthCurrentSec >= total) {
                nextTrack();
            } else {
                updateProgressUI((synthCurrentSec / total) * 100, synthCurrentSec, total);
            }
        }, 250);
    } catch (e) {}
}

function stopSynthFallback() {
    if (synthInterval) { clearInterval(synthInterval); synthInterval = null; }
    if (synthProgressInterval) { clearInterval(synthProgressInterval); synthProgressInterval = null; }
}

function syncAllPlayerUI() {
    const isLiked = likedIds.includes(currentTrack.id);

    // 1. Dynamic Island UI
    const diMiniArt = document.getElementById('di-mini-art');
    diMiniArt.src = currentTrack.cover;
    diMiniArt.classList.toggle('spin-slow', isPlaying);
    document.getElementById('di-mini-label').textContent = currentTrack.title;
    document.getElementById('di-exp-art').src = currentTrack.cover;
    document.getElementById('di-exp-title').textContent = currentTrack.title;
    document.getElementById('di-exp-artist').textContent = currentTrack.artist;
    document.getElementById('di-tot-time').textContent = currentTrack.duration;
    document.getElementById('di-play-icon').className = isPlaying ? 'fa-solid fa-pause text-xs' : 'fa-solid fa-play text-xs ml-0.5';

    ['di-eq-1', 'di-eq-2', 'di-eq-3', 'di-eq-4'].forEach((id, i) => {
        const el = document.getElementById(id);
        if (el) el.className = isPlaying ? `w-0.5 rounded-full eq-${i + 1}` : 'w-0.5 h-1.5 rounded-full opacity-50';
    });

    // 2. Floating Mini-Player Bar
    document.getElementById('mini-bar-art').src = currentTrack.cover;
    document.getElementById('mini-bar-title').textContent = currentTrack.title;
    document.getElementById('mini-bar-artist').textContent = currentTrack.artist;
    document.getElementById('mini-play-icon').className = isPlaying ? 'fa-solid fa-pause text-xs' : 'fa-solid fa-play text-xs ml-0.5';
    document.getElementById('mini-like-icon').className = `fa-${isLiked ? 'solid' : 'regular'} fa-heart`;

    // 3. Full-Screen Apple Music Sheet
    document.getElementById('sheet-bg-blur').src = currentTrack.cover;
    const mainArt = document.getElementById('sheet-main-art');
    mainArt.src = currentTrack.cover;
    mainArt.className = `w-full h-full object-cover rounded-3xl ${isPlaying ? 'art-playing' : 'art-paused'}`;
    document.getElementById('sheet-title').textContent = currentTrack.title;
    document.getElementById('sheet-artist').textContent = currentTrack.artist;
    document.getElementById('sheet-time-tot').textContent = currentTrack.duration;
    document.getElementById('sheet-play-icon').className = isPlaying ? 'fa-solid fa-pause text-2xl' : 'fa-solid fa-play text-2xl ml-1';
    document.getElementById('sheet-like-icon').className = `fa-${isLiked ? 'solid' : 'regular'} fa-heart text-sm`;

    // 4. Web Desktop Bottom Player Bar
    const webArt = document.getElementById('web-bot-art');
    if (webArt) {
        webArt.src = currentTrack.cover;
        document.getElementById('web-bot-title').textContent = currentTrack.title;
        document.getElementById('web-bot-artist').textContent = currentTrack.artist;
        document.getElementById('web-bot-play').className = isPlaying ? 'fa-solid fa-pause text-xs' : 'fa-solid fa-play text-xs ml-0.5';
        document.getElementById('web-bot-like').className = `fa-${isLiked ? 'solid' : 'regular'} fa-heart text-xs`;
        document.getElementById('web-time-tot').textContent = currentTrack.duration;
    }

    // 5. Android 15 Status Chip & Notification Shade Media Widget
    const andChipTitle = document.getElementById('android-chip-title');
    if (andChipTitle) {
        andChipTitle.textContent = currentTrack.title;
        document.getElementById('and-media-bg').src = currentTrack.cover;
        document.getElementById('and-media-art').src = currentTrack.cover;
        document.getElementById('and-media-title').textContent = currentTrack.title;
        document.getElementById('and-media-artist').textContent = currentTrack.artist;
        document.getElementById('and-tot-time').textContent = currentTrack.duration;
        document.getElementById('and-play-icon').className = isPlaying ? 'fa-solid fa-pause text-sm' : 'fa-solid fa-play text-sm';
    }
}

function updateProgressUI(pct, curSec, totSec) {
    const clamped = Math.min(100, Math.max(0, pct));
    document.getElementById('mini-progress-fill').style.width = `${clamped}%`;
    document.getElementById('di-scrub-fill').style.width = `${clamped}%`;
    document.getElementById('di-cur-time').textContent = formatTime(curSec);
    document.getElementById('sheet-scrub-fill').style.width = `${clamped}%`;
    document.getElementById('sheet-scrub-input').value = clamped;
    document.getElementById('sheet-time-cur').textContent = formatTime(curSec);
    document.getElementById('sheet-time-tot').textContent = formatTime(totSec);

    const webFill = document.getElementById('web-scrub-fill');
    if (webFill) {
        webFill.style.width = `${clamped}%`;
        document.getElementById('web-scrub-input').value = clamped;
        document.getElementById('web-time-cur').textContent = formatTime(curSec);
        document.getElementById('web-time-tot').textContent = formatTime(totSec);
    }
    // Drives the thin progress line on the compact phone-width web player bar
    const webBar = document.getElementById('web-player-bar');
    if (webBar) webBar.style.setProperty('--web-progress', `${clamped}%`);

    const andFill = document.getElementById('and-scrub-fill');
    if (andFill) {
        andFill.style.width = `${clamped}%`;
        document.getElementById('and-cur-time').textContent = formatTime(curSec);
        document.getElementById('and-tot-time').textContent = formatTime(totSec);
    }

    highlightActiveLyric(curSec);
}

function handleSeekPercent(pctVal) {
    const pct = parseFloat(pctVal);
    const total = currentTrack.durationSec || 220;
    const targetSec = (pct / 100) * total;
    seekToSeconds(targetSec);
}

function seekToSeconds(sec) {
    const total = currentTrack.durationSec || 220;
    if (usingSynthFallback) {
        synthCurrentSec = sec;
    } else if (audio.duration > 0) {
        audio.currentTime = sec;
    }
    updateProgressUI((sec / total) * 100, sec, total);
}

function seekFromIsland(e) {
    const bar = document.getElementById('di-scrub-bar');
    const rect = bar.getBoundingClientRect();
    const pct = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    handleSeekPercent(pct);
}

function toggleLikeCurrent() {
    toggleLikeTrack(currentTrack.id);
}

function toggleLikeTrack(id) {
    const idx = likedIds.indexOf(id);
    if (idx > -1) likedIds.splice(idx, 1);
    else likedIds.unshift(id);
    localStorage.setItem('sm_mob_liked', JSON.stringify(likedIds));
    syncAllPlayerUI();
    renderAllViews();
}

function toggleShuffle() {
    isShuffle = !isShuffle;
    document.getElementById('sheet-shuffle-btn').style.color = isShuffle ? 'var(--accent-color)' : 'rgba(255,255,255,0.6)';
}

function toggleRepeat() {
    isRepeat = !isRepeat;
    document.getElementById('sheet-repeat-btn').style.color = isRepeat ? 'var(--accent-color)' : 'rgba(255,255,255,0.6)';
}

function formatTime(s) {
    if (!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec < 10 ? '0' : ''}${sec}`;
}
