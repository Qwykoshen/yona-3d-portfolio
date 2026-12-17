/**
 * Studio Content Data
 *
 * This file contains all content items for the Studio monitor tower.
 * Each item will be displayed on a monitor in the tower.
 *
 * Platforms: 'youtube', 'blog', 'tiktok'
 */

export const PLATFORM_CONFIG = {
    youtube: {
        color: '#FF0000',
        accentColor: '#cc0000',
        icon: '▶',
        label: 'TV Videos',
        shape: 'tv', // Wide CRT style
    },
    blog: {
        color: '#4A90D9',
        accentColor: '#2d6cb5',
        icon: '▶',
        label: 'Monitor Videos',
        shape: 'monitor', // Thin desktop monitor
    },
    tiktok: {
        color: '#00F2EA',
        accentColor: '#FF0050',
        icon: '🎵',
        label: 'Phone Videos',
        shape: 'phone', // Vertical phone
    },
    instagram: {
        color: '#E1306C',
        accentColor: '#C13584',
        icon: '📷',
        label: 'Instagram',
        shape: 'phone',
    },
    x: {
        color: '#000000',
        accentColor: '#14171A',
        icon: '𝕏',
        label: 'X (Twitter)',
        shape: 'monitor',
    },
    linkedin: {
        color: '#0077B5',
        accentColor: '#005E93',
        icon: 'in',
        label: 'LinkedIn',
        shape: 'monitor',
    },
    codrops: {
        color: '#0099FF',
        accentColor: '#0077CC',
        icon: '💧',
        label: 'Codrops',
        shape: 'monitor',
    },
};

import { STUDIO_VIDEOS } from './videos';

// Slot identity follows its position in the tower, not the video it plays.
// Keep portrait films on phones and use landscape repeats for the extra monitors.
const videosById = new Map(STUDIO_VIDEOS.map(video => [video.id, video]));
const slots = (...numbers) => numbers.map(number => videosById.get(`video-${String(number).padStart(2, '0')}`));
const devices = {
    youtube: slots(1, 2, 3, 4, 5, 6, 7, 8),
    blog: slots(10, 11, 15, 16, 18, 2, 5, 7),
    tiktok: slots(9, 12, 13, 14, 17, 19, 20, 12, 17, 9, 20, 14),
};

export const CONTENT_DATA = Object.entries(devices).flatMap(([platform, videos]) =>
    videos.map((video, index) => ({
        id: `${platform}-${String(index + 1).padStart(2, '0')}`,
        videoId: video.id,
        title: video.title,
        platform,
        device: PLATFORM_CONFIG[platform].shape,
        frontTexture: `/textures/studio/${PLATFORM_CONFIG[platform].shape}_front.webp`,
        category: video.category,
        isStudioVideo: true,
        cover: video.cover,
        poster: video.cover,
        videoFile: video.videoUrl,
        videoUrl: '', // The overlay reserves this field for iframe embeds.
        description: '',
        url: '',
    }))
);

// Helper to get content by platform
export const getContentByPlatform = (platform) => {
    if (platform === 'all') return CONTENT_DATA;
    return CONTENT_DATA.filter(item => item.platform === platform);
};

// Get latest content (for "On Air" indicator)
export const getLatestContent = () => {
    return [...CONTENT_DATA].sort((a, b) => new Date(b.date) - new Date(a.date))[0];
};
