import { useEffect, useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { GALLERY_PROJECTS } from './galleryProjects';

// The paper mesh is 1.5 × 2. Draw in that same aspect ratio before it is bent.
const W = 768, H = 1024;
const font = 'system-ui, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
// Preserve checklist priority, including entries represented only by an abbreviation.
const printProjects = GALLERY_PROJECTS.map(p => {
    const seen = new Set();
    const techStack = p.techStack.filter(tech => {
        const name = tech.name.trim().toLowerCase();
        if (!name || seen.has(name)) return false;
        seen.add(name);
        return true;
    }).slice(0, 4);
    return { ...p, techStack, screenshots: p.screenshots?.length ? p.screenshots : [{ src: p.screenshot }] };
});
const urls = [...new Set(printProjects.flatMap(p => [p.front, ...p.screenshots.map(s => s.src),
    ...p.techStack.map(t => t.icon)]).filter(Boolean))];
const shot = { x: 54, y: 39, w: 660, h: 292, captionH: 39 };
// PaperMaterial reverses V on the back: raw mesh UV.y grows down the print.
export function inScreenshot(uv) {
    return uv && uv.x * W >= shot.x && uv.x * W <= shot.x + shot.w &&
        uv.y * H >= shot.y && uv.y * H <= shot.y + shot.h + shot.captionH;
}
export const slotX = i => (i - 1.5) * 0.28;

function surface(w = W, h = H) {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    return canvas.getContext('2d');
}
function texture(ctx) {
    const t = new CanvasTexture(ctx.canvas);
    t.colorSpace = SRGBColorSpace;
    return t;
}
function contain(ctx, img, x, y, w, h) {
    const s = Math.min(w / img.width, h / img.height);
    const dw = img.width * s, dh = img.height * s;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}
function paper() {
    const c = surface();
    c.fillStyle = '#f5efdf'; c.fillRect(0, 0, W, H);
    // Deterministic fine paper fibres; do not borrow any previous project's artwork.
    let seed = 73;
    const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
    c.fillStyle = 'rgba(89,70,43,.09)';
    for (let i = 0; i < 26000; i++) c.fillRect(random()*W, random()*H, 1 + random()*3, 1);
    c.strokeStyle = '#9d9587'; c.lineWidth = 2; c.strokeRect(14, 15, W-29, H-30);
    return c;
}
// Wrap Latin words together and allow CJK breaks. Measure every line with the
// actual system font; shrink to fit the allocated height rather than truncating.
function typeset(c, text, x, y, w, h, size, weight = 500) {
    let lines, leading;
    do {
        c.font = `${weight} ${size}px ${font}`;
        lines = [];
        for (const para of text.split('\n')) {
            let line = '';
            for (const token of para.match(/[A-Za-z0-9.]+|\s+|./gu) || []) {
                if (line && c.measureText(line + token).width > w) {
                    lines.push(line.trimEnd()); line = token.trimStart();
                } else line += token;
            }
            lines.push(line.trimEnd());
        }
        leading = size * 1.24; size--;
    } while (size > 0 && (lines.length * leading > h || lines.some(l => c.measureText(l).width > w)));
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#211f1b';
    lines.forEach((l, i) => c.fillText(l, x + w / 2, y + h / 2 + (i - (lines.length-1)/2)*leading));
}
function faces(p, images, canHover) {
    const title = p.title.replace('｜', '\n');
    const front = paper();
    typeset(front, title, 44, 65, 680, 184, 47, 700);
    contain(front, images[p.front], 48, 277, 672, 626);
    const paintedTexture = canHover ? texture(front) : null;
    let frontTexture = paintedTexture;
    if (canHover) {
        const sketch = surface(); sketch.drawImage(front.canvas, 0, 0);
        const pixels = sketch.getImageData(48, 277, 672, 626);
        const d = pixels.data;
        for (let i = 0; i < d.length; i += 4) {
            const g = (d[i]*0.299 + d[i+1]*0.587 + d[i+2]*0.114) * 0.86 + 25;
            d[i] = g; d[i+1] = g-2; d[i+2] = g-5;
        }
        sketch.putImageData(pixels, 48, 277); frontTexture = texture(sketch);
    } else frontTexture = texture(front);
    const back = paper();
    typeset(back, title, 44, 394, 680, 100, 40, 700);
    typeset(back, p.description, 45, 501, 678, 132, 32);
    typeset(back, 'TECH STACK', 48, 644, 672, 46, 30, 700);
    for (let i = 0; i < 4; i++) {
        const cx = W/2 + slotX(i)*512, cy = 752;
        back.strokeStyle = '#574e44'; back.lineWidth = 3;
        back.strokeRect(cx-45, cy-45, 90, 90);
        const tech = p.techStack[i];
        if (tech?.icon) contain(back, images[tech.icon], cx-35, cy-35, 70, 70);
        else if (tech) typeset(back, tech.short, cx-40, cy-34, 80, 68, 31, 650);
    }
    const backTextures = p.screenshots.map(({ src, label }, i, all) => {
        // Reuse the typeset lower half; switch the whole print with the same paper shader.
        const page = all.length === 1 ? back : surface();
        if (page !== back) page.drawImage(back.canvas, 0, 0);
        contain(page, images[src], shot.x, shot.y, shot.w, shot.h);
        if (all.length > 1) {
            typeset(page, `${i + 1} / ${all.length} · ${label} · 轻点换图 ›`,
                shot.x, shot.y + shot.h, shot.w, shot.captionH, 28, 650);
        } else typeset(page, 'PROJECT DETAILS', 48, 344, 672, 39, 29, 700);
        return texture(page);
    });
    return { ...p, frontTexture, paintedTexture, backTextures };
}
export function useGalleryCards(canHover) {
    const loaded = useTexture(urls);
    const buttonTexture = useTexture(canHover ? '/textures/gallery/przyciskdotylukartki_painted.webp' : '/textures/gallery/przyciskdotylukartki.webp');
    const cards = useMemo(() => {
        const images = Object.fromEntries(urls.map((url, i) => [url, loaded[i].image]));
        return printProjects.map(p => ({ ...faces(p, images, canHover), buttonTexture }));
    }, [loaded, canHover, buttonTexture]);
    useEffect(() => () => cards.forEach(p => {
        p.frontTexture.dispose(); p.paintedTexture?.dispose();
        p.backTextures.forEach(t => t.dispose());
    }), [cards]);
    return cards;
}
// Lightweight, non-interactive label. The plane and its canvas have equal aspect ratios.
export function GalleryLabel({ text, width, height, size = 44, position }) {
    const map = useMemo(() => {
        const c = surface(800, Math.round(800*height/width));
        typeset(c, text, 4, 0, 792, c.canvas.height, size, 650);
        return texture(c);
    }, [text, width, height, size]);
    useEffect(() => () => map.dispose(), [map]);
    return <mesh position={position} raycast={() => null}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} />
    </mesh>;
}
