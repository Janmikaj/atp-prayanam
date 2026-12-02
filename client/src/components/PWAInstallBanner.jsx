import React, { useState, useEffect } from 'react';
import { FaMobileAlt, FaTimes, FaDownload } from 'react-icons/fa';

const PWAInstallBanner = () => {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isDismissed, setIsDismissed] = useState(false);

    useEffect(() => {
        const handler = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
            if (!localStorage.getItem('pwa_dismissed')) {
                setIsVisible(true);
            }
        };

        window.addEventListener('beforeinstallprompt', handler);

        // Show banner on mobile devices if not installed
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        if (isMobile && !window.matchMedia('(display-mode: standalone)').matches && !localStorage.getItem('pwa_dismissed')) {
            setIsVisible(true);
        }

        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    const handleInstallClick = async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                setIsVisible(false);
            }
            setDeferredPrompt(null);
        } else {
            alert('To install on iOS: Tap the Share icon (□↑) in Safari and tap "Add to Home Screen". On Android: Tap browser menu (⋮) and tap "Install app".');
        }
    };

    const handleDismiss = () => {
        setIsVisible(false);
        setIsDismissed(true);
        localStorage.setItem('pwa_dismissed', 'true');
    };

    if (!isVisible || isDismissed) return null;

    return (
        <div style={{
            background: 'linear-gradient(90deg, #1e3a8a, #1d4ed8)',
            color: 'white',
            padding: '0.65rem 1rem',
            position: 'sticky',
            top: 0,
            zIndex: 1100,
            boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            fontSize: '0.85rem'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>
                    <FaMobileAlt />
                </div>
                <div>
                    <span style={{ fontWeight: 800, display: 'block', lineHeight: 1.2 }}>Install ATP Prayanam App</span>
                    <span style={{ fontSize: '0.72rem', opacity: 0.9 }}>Get fast access & instant booking alerts</span>
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                <button
                    type="button"
                    onClick={handleInstallClick}
                    style={{
                        background: '#ffffff',
                        color: 'var(--rb-blue)',
                        border: 'none',
                        padding: '0.4rem 0.85rem',
                        borderRadius: 'var(--rb-radius-pill)',
                        fontWeight: 800,
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                    }}
                >
                    <FaDownload /> Install App
                </button>
                <button
                    type="button"
                    onClick={handleDismiss}
                    style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.8)', cursor: 'pointer', padding: '0.25rem', fontSize: '1rem' }}
                    title="Dismiss"
                >
                    <FaTimes />
                </button>
            </div>
        </div>
    );
};

export default PWAInstallBanner;
