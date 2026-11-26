// Tailwind Play CDN configuration (must load right after the CDN script)
tailwind.config = {
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                spBlack: '#000000',
                spBase: '#121212',
                spElevated: '#1C1C1E',
                spHighlight: '#2C2C2E',
                albedoAccent: 'var(--accent-color)',
                albedoHover: 'var(--accent-hover)',
                spSubtext: '#A1A1AA',
                spMuted: '#71717A'
            }
        }
    }
}
