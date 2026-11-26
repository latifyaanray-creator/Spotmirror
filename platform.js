function switchPlatformMode(mode) {
    platformMode = mode;
    // Only remember a manual choice in demo mode; normal visitors always get auto-detect
    if (IS_DEMO) localStorage.setItem('sm_proto_platform', mode);

    const webShell = document.getElementById('web-desktop-shell');
    const phoneShell = document.getElementById('phone-container');
    const btnWeb = document.getElementById('plat-btn-web');
    const btnMob = document.getElementById('plat-btn-mobile');
    const btnAnd = document.getElementById('plat-btn-android');
    const frameBtn = document.getElementById('frame-toggle-btn');

    const iosIslandWrapper = document.getElementById('ios-island-wrapper');
    const androidPunchHole = document.getElementById('android-camera-hole');
    const androidStatusChip = document.getElementById('android-status-chip');
    const android5gBadge = document.getElementById('android-5g-badge');
    const navBar = phoneShell ? phoneShell.querySelector('nav') : null;

    // Reset switcher buttons
    [btnWeb, btnMob, btnAnd].forEach(b => {
        if (!b) return;
        b.style.background = 'transparent';
        b.className = 'px-3 py-1.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 text-zinc-400 hover:text-white';
    });

    if (mode === 'web') {
        // Empty the phone view so its inputs (chat, search, comments) don't share
        // IDs with the web panels and hijack getElementById lookups.
        clearMobileView();
        closeFullNowPlayingSheet();
        toggleAndroidShade(false);
        webShell.classList.remove('hidden');
        webShell.classList.add('flex');
        phoneShell.classList.add('hidden');
        frameBtn.classList.add('hidden');

        btnWeb.style.background = 'var(--accent-color)';
        btnWeb.className = 'px-3 py-1.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 text-black shadow';

        renderWebDesktop();
    } else {
        // Same reason as above, the other way round
        clearWebViews();
        if (IS_DEMO) hideWebToast();
        webShell.classList.add('hidden');
        webShell.classList.remove('flex');
        phoneShell.classList.remove('hidden');
        frameBtn.classList.remove('hidden');

        if (mode === 'android') {
            btnAnd.style.background = 'var(--accent-color)';
            btnAnd.className = 'px-3 py-1.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 text-black shadow';

            phoneShell.classList.add('android-shell');
            if (iosIslandWrapper) iosIslandWrapper.classList.add('hidden');
            if (androidPunchHole) androidPunchHole.classList.remove('hidden');
            if (androidStatusChip) {
                androidStatusChip.classList.remove('hidden');
                androidStatusChip.classList.add('flex');
            }
            if (android5gBadge) android5gBadge.classList.remove('hidden');
            if (navBar) {
                navBar.classList.remove('apple-glass-tab');
                navBar.classList.add('android-m3-tab');
            }
        } else {
            // iOS Mode
            btnMob.style.background = 'var(--accent-color)';
            btnMob.className = 'px-3 py-1.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 text-black shadow';

            phoneShell.classList.remove('android-shell');
            toggleAndroidShade(false);
            if (iosIslandWrapper) iosIslandWrapper.classList.remove('hidden');
            if (androidPunchHole) androidPunchHole.classList.add('hidden');
            if (androidStatusChip) {
                androidStatusChip.classList.add('hidden');
                androidStatusChip.classList.remove('flex');
            }
            if (android5gBadge) android5gBadge.classList.add('hidden');
            if (navBar) {
                navBar.classList.add('apple-glass-tab');
                navBar.classList.remove('android-m3-tab');
            }
        }

        renderActiveMobileTab();
    }
    syncAllPlayerUI();
}

function toggleAndroidShade(forceState) {
    isAndroidShadeOpen = typeof forceState === 'boolean' ? forceState : !isAndroidShadeOpen;
    const shade = document.getElementById('android-shade-panel');
    if (!shade) return;
    if (isAndroidShadeOpen) {
        shade.classList.remove('shade-closed');
        shade.classList.add('shade-open');
    } else {
        shade.classList.remove('shade-open');
        shade.classList.add('shade-closed');
    }
}

function handleStatusBarClick() {
    if (platformMode === 'android') {
        toggleAndroidShade();
    }
}

function seekFromAndroidShade(e) {
    const bar = document.getElementById('and-scrub-bar');
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    const pct = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    handleSeekPercent(pct);
}

// Only the visible platform is rendered. Both share the same view builders
// (and therefore the same element IDs), so rendering both at once caused
// duplicate IDs and inputs that read from the hidden copy.
function renderAllViews() {
    if (platformMode === 'web') {
        renderWebDesktop();
    } else {
        renderActiveMobileTab();
    }
}

function clearMobileView() {
    const m = document.getElementById('mobile-scroll-view');
    if (m) m.innerHTML = '';
}

function clearWebViews() {
    ['web-center-viewport', 'web-right-content', 'web-library-list'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = '';
    });
}

// Scrolls whichever main view is active back to the top
function scrollActiveViewToTop() {
    const id = platformMode === 'web' ? 'web-center-viewport' : 'mobile-scroll-view';
    const el = document.getElementById(id);
    if (el) el.scrollTop = 0;
    // On narrow screens the web shell itself scrolls, not the center panel
    if (platformMode === 'web' && window.innerWidth < 1024) {
        const shell = document.getElementById('web-desktop-shell');
        if (shell) shell.scrollTop = 0;
    }
}

function updateClock() {
    const el = document.getElementById('ios-clock');
    if (!el) return;
    const now = new Date();
    let h = now.getHours();
    const m = now.getMinutes();
    h = h % 12 || 12;
    el.textContent = `${h}:${m < 10 ? '0' : ''}${m}`;

    const dateEl = document.getElementById('android-shade-date');
    if (dateEl) {
        dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }
}

// =====================================================================
// 4. DYNAMIC ISLAND & HARDWARE SHELL CONTROLS
// =====================================================================
function setDynamicIslandState(newState) {
    islandState = newState;
    const island = document.getElementById('dynamic-island');
    const vCompact = document.getElementById('di-view-compact');
    const vToast = document.getElementById('di-view-toast');
    const vExp = document.getElementById('di-view-expanded');

    island.classList.remove('di-compact', 'di-playing', 'di-toast', 'di-expanded');
    vCompact.classList.add('hidden');
    vToast.classList.add('hidden');
    vToast.classList.remove('flex');
    vExp.classList.add('hidden');
    vExp.classList.remove('flex');

    if (newState === 'expanded') {
        island.classList.add('di-expanded');
        vExp.classList.remove('hidden');
        vExp.classList.add('flex');
    } else if (newState === 'toast') {
        island.classList.add('di-toast');
        vToast.classList.remove('hidden');
        vToast.classList.add('flex');
    } else {
        island.classList.add('di-playing');
        vCompact.classList.remove('hidden');
    }
}

function toggleDynamicIslandExpand(e) {
    if (e) e.stopPropagation();
    if (islandState === 'expanded') {
        setDynamicIslandState('playing');
    } else {
        setDynamicIslandState('expanded');
    }
}

function triggerIslandNotification(friend, messageText) {
    clearTimeout(islandToastTimer);
    document.getElementById('di-toast-avatar').src = friend.avatar;
    document.getElementById('di-toast-name').textContent = friend.name;
    document.getElementById('di-toast-msg').textContent = messageText;

    // Also populate Android Heads-Up Banner if in Android mode
    const andToast = document.getElementById('android-headsup-toast');
    if (andToast) {
        document.getElementById('and-toast-avatar').src = friend.avatar;
        document.getElementById('and-toast-name').textContent = friend.name;
        document.getElementById('and-toast-msg').textContent = messageText;
        if (platformMode === 'android' && IS_DEMO) {
            andToast.classList.remove('hidden');
            andToast.classList.add('flex');
        }
    }

    // Outside demo mode there's no fake island/status bar, so a plain in-app toast
    // is used on every device. In demo mode it's only needed for the web layout.
    if (platformMode === 'web' || !IS_DEMO) {
        document.getElementById('web-toast-avatar').src = friend.avatar;
        document.getElementById('web-toast-name').textContent = friend.name;
        document.getElementById('web-toast-msg').textContent = messageText;
        document.getElementById('web-toast').classList.remove('toast-hidden');
    }

    setDynamicIslandState('toast');

    islandToastTimer = setTimeout(() => {
        if (islandState === 'toast') {
            setDynamicIslandState('playing');
        }
        hideAndroidToast();
        hideWebToast();
    }, 4200);
}

function hideAndroidToast() {
    const andToast = document.getElementById('android-headsup-toast');
    if (andToast) {
        andToast.classList.add('hidden');
        andToast.classList.remove('flex');
    }
}

function hideWebToast() {
    const t = document.getElementById('web-toast');
    if (t) t.classList.add('toast-hidden');
}

function simulateIncomingFriendPing() {
    const friend = FRIENDS[Math.floor(Math.random() * FRIENDS.length)];
    const samplePings = [
        'Sent you "Take Me as I Am" in Chat 🔥',
        'Started a Live Albedo Jam session 🎧',
        'Yo! Hop into the listening room!'
    ];
    const msg = samplePings[Math.floor(Math.random() * samplePings.length)];
    if (!chatThreads[friend.id]) chatThreads[friend.id] = [];
    chatThreads[friend.id].push({
        from: 'them',
        trackId: friend.trackId,
        text: msg,
        time: 'Just now'
    });
    localStorage.setItem('sm_mob_chats', JSON.stringify(chatThreads));
    triggerIslandNotification(friend, msg);
    renderAllViews();
}

function openChatFromIsland() {
    clearTimeout(islandToastTimer);
    setDynamicIslandState('playing');
    hideAndroidToast();
    hideWebToast();

    if (platformMode === 'web') {
        switchWebRightTab('chat');
        // On stacked (narrow) layouts the chat panel is further down the page
        if (window.innerWidth < 1024) {
            const panel = document.getElementById('web-right-aside');
            if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
    }

    closeFullNowPlayingSheet();
    switchMobileTab('chat');
}

function toggleFrameMode() {
    isFullMobileFrame = !isFullMobileFrame;
    const phone = document.getElementById('phone-container');
    const label = document.getElementById('frame-toggle-label');
    if (isFullMobileFrame) {
        phone.classList.add('full-mobile-shell');
        label.textContent = 'Show Device Frame';
    } else {
        phone.classList.remove('full-mobile-shell');
        label.textContent = 'Full Mobile View';
    }
}
