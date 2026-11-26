// =====================================================================
// 3. INITIALIZATION & CLOCK
// =====================================================================
window.onload = function () {
    if (!IS_DEMO) {
        document.body.classList.add('app-mode');
        document.title = 'Spotmirror';
    }

    applyThemePreset(currentThemeId, false);
    applyWallpaperPreset(currentWallpaperId, false);
    setCardOpacity(cardOpacity, false);
    setupAudioEvents();
    setupMediaSessionBridge();
    syncAllPlayerUI();
    switchPlatformMode(platformMode);
    updateFeedbackBadge();
    updateClock();
    setInterval(updateClock, 30000);

    // Outside demo mode, follow the device when the window is resized or the
    // phone/tablet is rotated across the phone ↔ web breakpoint.
    if (!IS_DEMO) {
        let resizeTimer = null;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const wanted = detectPlatform();
                if (wanted !== platformMode) switchPlatformMode(wanted);
            }, 200);
        });
    }
};
