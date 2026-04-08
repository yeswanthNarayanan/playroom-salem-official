'use client';

import { usePOSStore } from '@/store/pos-store';
import { WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';

/**
 * Full-screen overlay that blocks ALL user interactions when offline.
 * This is the ultimate guard — even if individual action guards fail,
 * the user physically cannot click anything behind this overlay.
 */
export default function OfflineOverlay() {
    const isOnline = usePOSStore((s) => s.isOnline);
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    // Don't render on server or before client hydration
    if (!mounted) return null;

    // Online — no overlay
    if (isOnline) return null;

    return (
        <div className="fixed inset-0 z-[9999] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center">
            <div className="bg-white rounded-2xl shadow-2xl p-8 mx-4 max-w-sm w-full text-center animate-in fade-in zoom-in-95 duration-200">
                <div className="mx-auto w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                    <WifiOff className="w-8 h-8 text-red-500" />
                </div>
                <h2 className="text-xl font-bold text-slate-800 mb-2">No Internet Connection</h2>
                <p className="text-sm text-slate-500 mb-4 leading-relaxed">
                    Connect to the internet to perform activities. 
                    The app will automatically resume once the connection is restored.
                </p>
                <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                    <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>
                    Waiting for connection...
                </div>
            </div>
        </div>
    );
}
