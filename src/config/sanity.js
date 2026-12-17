import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';

// ============================================
// ⚙️ SANITY 开关（方案 A：本地数据模式）
// ============================================
// 设为 false 即明确关闭 Sanity 数据读取：
// Gallery / Studio / About 将全部使用本地硬编码数据与素材，
// 不再发起任何 Sanity 请求。若日后想启用你自己的 Sanity CMS，
// 把 SANITY_ENABLED 改为 true 并填写你自己的 projectId 即可。
export const SANITY_ENABLED = false;

// 真实项目启用时才填写（只允许 a-z 0-9 和连字符）。
// 关闭状态下这里保持占位值即可，不会实例化真实 client。
const SANITY_PROJECT_ID = 'your-project-id';

const createDisabledStub = () => ({
    config: () => ({ projectId: 'YOUR_PROJECT_ID', dataset: 'production' }),
    fetch: () => Promise.resolve(null),
    withConfig: () => createDisabledStub(),
});

export const sanityClient = SANITY_ENABLED
    ? createClient({
        projectId: SANITY_PROJECT_ID,
        dataset: 'production',
        useCdn: true, // `false` dla środowiska dev, `true` dla produkcji żeby było szybciej
        apiVersion: '2024-03-01', // aktualna data API
    })
    : createDisabledStub();

// createImageUrlBuilder 也需要合法的 client，关闭时给一个惰性的安全实现，
// 避免在 import 阶段抛错导致整个应用无法挂载。
const builder = SANITY_ENABLED ? createImageUrlBuilder(sanityClient) : null;

// Funkcja pomocnicza do generowania adresów URL obrazków z Sanity
export const urlFor = (source) => {
    if (!builder) {
        // 关闭状态下的链式占位，保证调用方 .width().quality().auto().url() 不报错
        const chain = {
            url: () => null,
            width: () => chain,
            height: () => chain,
            quality: () => chain,
            auto: () => chain,
            fit: () => chain,
        };
        return chain;
    }
    return builder.image(source);
};

// Funkcja pomocnicza do zamiany domeny Sanity na proxy w Cloudflare
export const getProxyUrl = (imageBuilder) => {
    if (!imageBuilder) return null;
    const url = imageBuilder.url();
    if (url && typeof window !== 'undefined') {
        return url.replace('https://cdn.sanity.io', '/sanity-cdn');
    }
    return url;
};
