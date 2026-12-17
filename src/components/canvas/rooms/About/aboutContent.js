// About 模块完整文案数据源（方案 A：DOM 详情面板）
// 3D 场景里的四个节点只保留短英文标识；完整正文在此定义，
// 点击节点后通过现有 HUD 面板（GlobalOverlay 的 detail 布局）展示。
//
// 说明：
// - 文案严格来自用户提供的内容，未新增任何未经确认的经历/数据/技能。
// - 各节点统一用 sections[] 结构，overlay 的 detail 布局按字段渲染。

export const ABOUT_CONTENT = {
    // 一、Intro｜个人简介
    intro: {
        layout: 'detail',
        eyebrow: 'INTRO / ABOUT ME',
        title: '让创意发生，也让想法落地',
        sections: [
            {
                paragraphs: [
                    '我是 Yona，一名网络工程专业毕业生，也是一位持续探索 AI 应用与数字内容创作的实践者。',
                    '从 AIGC 视频、原创角色 IP，到 AI 驱动的智能问答系统，我一直在尝试将创意、工具与技术结合，把抽象的想法转化为可观看、可交互的作品。',
                    '我关注的不只是 AI 能生成什么，更是如何根据实际需求选择合适的工具与实现方式，让创意形成完整的内容，让技术成为解决问题的手段。'
                ]
            }
        ]
    },

    // 二、Journey｜教育经历
    journey: {
        layout: 'detail',
        eyebrow: 'JOURNEY / EDUCATION',
        title: '从工程基础，到 AI 实践',
        sections: [
            {
                // 学校名称 / 专业 / 就读时间 独立展示
                heading: '郑州航空航天大学',
                subheading: '网络工程 · 本科',
                meta: ['2022.09 — 2026.06'],
                paragraphs: [
                    '在本科阶段接受网络工程相关专业学习，并逐步将兴趣延伸至人工智能应用、数字内容创作与 Web 系统实践。',
                    '从接触 AI 创作工具，到参与实际内容项目，再到尝试将大模型能力整合进 Web 应用，我不断拓展自己对技术和创作的理解，并在实践中探索两者结合的更多可能。'
                ]
            }
        ]
    },

    // 三、Skills｜技能概览（三个独立分组）
    skills: {
        layout: 'detail',
        eyebrow: 'SKILLS / CAPABILITIES',
        title: 'Skills / Capabilities',
        sections: [
            {
                heading: '01 · AIGC & Visual Creation',
                subheading: '数字内容创作与视觉表达',
                paragraphs: [
                    '具备 AI 视频创作与视觉内容制作实践，涉及角色设定、世界观构建、脚本撰写、分镜设计、图像生成、视频生成及后期剪辑。',
                    '熟悉多种 AI 创作工具，能够根据创作需求组合使用不同工具，将创意构思逐步转化为视觉内容与成片。'
                ],
                tools: ['Midjourney', 'Veo', '即梦', '可灵', '海螺', 'After Effects 等']
            },
            {
                heading: '02 · AI Application',
                subheading: '大模型应用与功能集成',
                paragraphs: [
                    '具备智能问答应用实践经验，围绕大模型接口调用、FAQ 相似度匹配、知识图谱及后台管理等功能参与系统设计与实现，关注 AI 能力如何转化为可使用的产品功能。',
                    '通过毕业设计探索大模型、知识组织与 Web 应用的结合方式，并积累 AI 辅助开发、功能调试和系统集成方面的实践经验。'
                ],
                tools: ['DeepSeek API', 'TF-IDF', '知识图谱', 'AI 辅助开发']
            },
            {
                heading: '03 · Web Development',
                subheading: 'Web 系统与工程实践',
                paragraphs: [
                    '具备前后端项目开发实践，接触 Python、Django、Vue 3 等技术，参与界面实现、功能集成与问题排查，并使用 AI 编程工具辅助开发与调试。',
                    '关注从需求梳理、界面设计到功能实现和运行验证的完整过程，尝试将大模型能力整合到实际的 Web 应用中。'
                ],
                tools: ['Python', 'Django', 'Vue 3', 'API 集成', '前后端交互', '项目调试']
            }
        ]
    },

    // 四、Awards → Experience｜工作经历（时间倒序）
    experience: {
        layout: 'detail',
        eyebrow: 'EXPERIENCE / SELECTED WORK',
        title: '工作经历',
        sections: [
            {
                heading: 'AIGC 视频与原创 IP 创作',
                subheading: '香港海得塔科技有限公司',
                meta: ['2025.06 — 至今'],
                paragraphs: [
                    '围绕 StarAI 原创角色 IP「Rayla & Kivr」参与角色世界观、故事线及视觉体系建设，负责从脚本撰写、分镜设计到视频剪辑的创作流程，并制作活动宣传视频、静态海报等视觉物料。',
                    '同时参与 X、TikTok 海外社交平台的官方视觉内容建设，围绕原创角色和品牌视觉持续开展内容创作，探索 AI 内容创作在 IP 表达、品牌视觉与海外传播中的应用。'
                ],
                // 作简历中记录的项目成果展示；不声称粉丝增长均为个人带来，也不推算新数据。
                stats: [
                    '相关账号累计粉丝：105.7K',
                    '活动宣传视频：100+ 条',
                    '静态海报及视觉物料：150+ 套'
                ]
            },
            {
                heading: 'AI 游戏宣传与视频制作',
                subheading: '北京行云智远科技有限公司',
                meta: ['2025.04 — 2025.06'],
                paragraphs: [
                    '根据项目需求制作游戏宣传视频与买量广告，参与创意策划、文生图、图生视频、配音、剪辑及 After Effects 后期合成，完成从视觉构思到成片交付的内容制作流程。',
                    '通过不同生成工具与后期制作方式的组合，将创意方案转化为适用于游戏宣传场景的视觉内容，兼顾画面表现力与广告内容的呈现需求。'
                ]
            },
            {
                heading: '数字内容与教学动画制作',
                subheading: '武汉振烨信息技术有限公司',
                meta: ['2024.01 — 2025.01'],
                paragraphs: [
                    '参与教学微课、动画与绘画类内容制作，并承担部分竞赛及学术材料的资料整理、选题策划与文本撰写工作。',
                    '在相关工作中积累了视觉制作、内容组织与文字表达方面的实践经验，能够结合不同受众与主题要求完成相应的数字内容制作任务。'
                ]
            }
        ]
    }
};

// 工作经历三条（时间倒序）对应的短卡片标识，用于 3D 场景中的三张卡片
export const EXPERIENCE_CARDS = [
    { label: 'IP & VIDEO', detail: 'experience', index: 0 },
    { label: 'GAME PROMO', detail: 'experience', index: 1 },
    { label: 'EDU CONTENT', detail: 'experience', index: 2 }
];
