import { useEffect, useRef } from 'react';
import { useScene } from '../context/SceneContext';

/**
 * useDocumentMeta — Dynamic Meta Tags & Virtual Routing (History API)
 * 
 * Updates the browser URL, page title, and meta description
 * whenever the user enters/exits a 3D room. Also handles the
 * browser back/forward buttons for seamless navigation.
 */

// 站点地址（用于 canonical / og:url）—— 域名确定后替换为正式地址
const SITE_URL = 'https://your-domain.com';

// 与 index.html 静态 SEO 保持一致（真实品牌），避免运行时覆盖成占位
const ROOM_META = {
    null: {
        path: '/',
        title: 'Yona（沈怡凝）| AI 应用实践者 · AIGC 创作与 AI 产品体验',
        description: 'Yona（沈怡凝）的个人作品集 —— AI 应用实践者，专注于智能体应用、AIGC 创作与 AI 产品体验。以交互式 3D 场景呈现作品与项目。',
    },
    about: {
        path: '/about',
        title: '关于我 — Yona 作品集',
        description: '了解 Yona（沈怡凝）—— AI 应用实践者，专注智能体应用、AIGC 创作与 AI 产品体验。',
    },
    gallery: {
        path: '/gallery',
        title: '作品与项目 — Yona 作品集',
        description: '以交互式 3D 画廊形式展示 Yona 的项目与作品。',
    },
    studio: {
        path: '/studio',
        title: '创作工作室 — Yona 作品集',
        description: '在沉浸式 3D 空间中呈现 Yona 的视频、创作与内容。',
    },
    contact: {
        path: '/contact',
        title: '联系 — Yona 作品集',
        description: '获取 Yona（沈怡凝）的联系方式与社交链接。',
    },
};

// Map URL paths back to room IDs for deep linking
const PATH_TO_ROOM = {
    '/': null,
    '/about': 'about',
    '/gallery': 'gallery',
    '/studio': 'studio',
    '/contact': 'contact',
};

/**
 * Returns the room ID that the initial URL points to (for deep linking).
 * Call this once at app startup to determine if we need to auto-teleport.
 */
export function getInitialRoomFromUrl() {
    const { pathname } = window.location;
    const base = import.meta.env.BASE_URL;
    if (!pathname.startsWith(base)) return null;
    const path = '/' + pathname.slice(base.length).replace(/\/+$/, '');
    return PATH_TO_ROOM[path] !== undefined ? PATH_TO_ROOM[path] : null;
}

export function useDocumentMeta() {
    const { currentRoom, teleportTo, hasEntered } = useScene();
    const isHandlingPopState = useRef(false);
    const lastPushedRoom = useRef(undefined); // Track what we last pushed to avoid duplicates

    // Update document meta and URL when room changes
    useEffect(() => {
        const roomKey = currentRoom === null ? 'null' : currentRoom;
        const meta = ROOM_META[roomKey] || ROOM_META['null'];
        const browserPath = import.meta.env.BASE_URL + meta.path.slice(1);

        // Update the page title
        document.title = meta.title;

        // Update meta description
        const descTag = document.querySelector('meta[name="description"]');
        if (descTag) {
            descTag.setAttribute('content', meta.description);
        }

        // Update OG meta tags
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) ogTitle.setAttribute('content', meta.title);

        const ogDesc = document.querySelector('meta[property="og:description"]');
        if (ogDesc) ogDesc.setAttribute('content', meta.description);

        const ogUrl = document.querySelector('meta[property="og:url"]');
        if (ogUrl) ogUrl.setAttribute('content', `${SITE_URL}${meta.path}`);

        // Update canonical link to ensure virtual routes are correctly indexable as separate pages
        const canonicalTag = document.querySelector('link[rel="canonical"]');
        if (canonicalTag) {
            canonicalTag.setAttribute('href', `${SITE_URL}${meta.path}`);
        }

        // Push to browser history (only if not handling a popstate event and room actually changed)
        if (!isHandlingPopState.current && lastPushedRoom.current !== currentRoom) {
            // Use replaceState for the very first load, pushState for subsequent navigations
            if (lastPushedRoom.current === undefined) {
                window.history.replaceState({ room: currentRoom }, '', browserPath);
            } else {
                window.history.pushState({ room: currentRoom }, '', browserPath);
            }
            lastPushedRoom.current = currentRoom;
        }

        isHandlingPopState.current = false;
    }, [currentRoom]);

    // Handle browser back/forward buttons
    useEffect(() => {
        const handlePopState = (event) => {
            isHandlingPopState.current = true;
            const targetRoom = event.state?.room ?? null;
            lastPushedRoom.current = targetRoom;

            if (targetRoom === null) {
                // Going back to corridor — we don't teleport, just need to trigger exit
                // The SceneContext requestExit will handle the animation
                // For now, we update meta immediately
                const meta = ROOM_META['null'];
                document.title = meta.title;
            } else if (hasEntered) {
                // Teleport to the target room
                teleportTo(targetRoom);
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [teleportTo, hasEntered]);
}
