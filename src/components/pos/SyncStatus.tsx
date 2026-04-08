'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { usePOSStore } from '@/store/pos-store';
import { Cloud, Loader2, WifiOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useRealtimeSync } from '@/hooks/useRealtimeSync';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Pings Supabase REST endpoint with a raw fetch + timeout.
 * This is far more reliable than navigator.onLine or the Supabase JS client.
 */
async function checkRealConnectivity(): Promise<boolean> {
    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(`${SUPABASE_URL}/rest/v1/menu_items?select=id&limit=1`, {
            method: 'HEAD',
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            },
            signal: controller.signal,
        });
        clearTimeout(timeout);
        return res.ok;
    } catch {
        return false;
    }
}

export function SyncStatus() {
    const [mounted, setMounted] = useState(false);
    const isOnline = usePOSStore((s) => s.isOnline);
    const isSyncing = usePOSStore((s) => s.isSyncing);
    const setOnline = usePOSStore((s) => s.setOnline);
    const fetchMenu = usePOSStore((s) => s.fetchMenuFromSupabase);
    const fetchOrders = usePOSStore((s) => s.fetchOrdersFromSupabase);
    const fetchKitchenTickets = usePOSStore((s) => s.fetchKitchenTicketsFromSupabase);
    const menuLoaded = usePOSStore((s) => s.menuLoaded);
    const initialCheckDone = useRef(false);

    // Mount Supabase Realtime subscriptions + polling fallback
    useRealtimeSync();

    useEffect(() => { setMounted(true); }, []);

    // Real connectivity check + browser events
    const doConnectivityCheck = useCallback(async () => {
        const online = await checkRealConnectivity();
        const store = usePOSStore.getState();
        if (online !== store.isOnline) {
            store.setOnline(online);
        }
        return online;
    }, []);

    // On mount
    useEffect(() => {
        if (initialCheckDone.current) return;
        initialCheckDone.current = true;
        doConnectivityCheck().then((online) => {
            if (online) {
                fetchMenu();
                fetchOrders();
                fetchKitchenTickets();
            }
        });
    }, [doConnectivityCheck, fetchMenu, fetchOrders, fetchKitchenTickets]);

    // Browser online/offline events — treat them as hints, then verify
    useEffect(() => {
        const goOffline = () => {
            usePOSStore.getState().setOnline(false);
        };
        const goOnline = () => {
            doConnectivityCheck();
        };
        window.addEventListener('online', goOnline);
        window.addEventListener('offline', goOffline);
        return () => {
            window.removeEventListener('online', goOnline);
            window.removeEventListener('offline', goOffline);
        };
    }, [doConnectivityCheck]);

    // Poll connectivity every 3 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            doConnectivityCheck();
        }, 3000);
        return () => clearInterval(interval);
    }, [doConnectivityCheck]);

    if (!mounted) {
        return (
            <Badge variant="secondary" className="bg-slate-100 text-slate-500 border-none">
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                Loading...
            </Badge>
        );
    }

    if (isSyncing) {
        return (
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-none animate-pulse">
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                Syncing...
            </Badge>
        );
    }

    if (!isOnline) {
        return (
            <Badge variant="outline" className="text-red-600 border-red-300 bg-red-50 animate-pulse">
                <WifiOff className="w-4 h-4 mr-1" />
                No Internet
            </Badge>
        );
    }

    return (
        <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-none">
            <Cloud className="w-4 h-4 mr-1" />
            Cloud Synced
        </Badge>
    );
}
