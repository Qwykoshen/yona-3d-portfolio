// Use Vite's deployment base for both covers and local technology logos.
const galleryRoot = `${import.meta.env?.BASE_URL ?? '/'}textures/gallery/`
const projectImage = (filename) => `${galleryRoot}projects/${filename}`
const cover = (filename) => {
  const screenshot = projectImage(filename)
  return { front: screenshot, screenshot }
}

// Local SVGs from Iconify: devicon (MIT), except simple-icons:django (CC0).
const logo = (name, short, file) => ({ name, short, icon: `${galleryRoot}${file}.svg` })
const javascript = logo('JavaScript', 'JS', 'javascript')
const threejs = logo('Three.js', '3JS', 'threejs')
const html5 = logo('HTML5', 'H5', 'html5')
const zhiyanChat = cover('知言.png')

export const GALLERY_PROJECTS = [
  {
    id: 'fogford',
    title: 'Fogford｜雾谷渡口',
    description: '化身旅人，在雾中山谷环视四周、自由行走，听环境音效随脚步与地形变化。',
    ...cover('雾谷渡口.jpg'),
    techStack: [
      javascript,
      { name: 'WebGL 2', short: 'GL2' },
      { name: 'Web Audio API', short: 'WA' },
      html5,
    ],
    url: 'https://qwykoshen.github.io/fogford-webgl/fogford/',
  },
  {
    id: 'intertidal-waterscapes',
    title: 'Intertidal Waterscapes｜潮间水景',
    description: '镜头间的涟漪串起潮池、寄居蟹、珍珠湾与溪石四景，水下焦散光纹在生物身边流动。',
    ...cover('潮间水景.png'),
    techStack: [
      javascript,
      threejs,
      { name: 'GLSL', short: 'GLSL' },
      { name: 'WebGL 2', short: 'GL2' },
    ],
    url: 'https://qwykoshen.github.io/intertidal-waterscapes/',
  },
  {
    id: 'sunspan',
    title: 'Sunspan｜巡日桥',
    description: '在 Canvas 2D 横版关卡中转动手轮、调整日镜，解开桥面与石阶的机关。角色动作配有音乐与音效。',
    ...cover('巡日桥.jpg'),
    techStack: [
      javascript,
      html5,
      { name: 'Canvas 2D', short: 'C2D' },
      logo('Python 3（构建工具）', 'Py', 'python'),
    ],
    url: 'https://qwykoshen.github.io/sunspan/',
  },
  {
    id: 'vane-pass',
    title: 'Vane Pass｜赤锈矿海·云隙',
    description: '在浏览器的三维世界中驾驶飞行器，伴随飞行音效掠过铁锈色峡谷与矿区，在云层间自由探索。',
    ...cover('赤锈矿海·云隙.jpg'),
    techStack: [
      javascript,
      threejs,
      { name: 'WebGL', short: 'GL' },
      logo('Node.js（仅构建环境）', 'Node', 'nodejs'),
    ],
    url: 'https://qwykoshen.github.io/vane-pass/',
  },
  {
    id: 'campus-knowledge',
    title: '知言｜校园智能问答系统',
    description: '知言匹配校园 FAQ、检索文档，结合知识图谱中的实体关系回答问题。师生可连续追问、回看历史对话；管理员可维护知识库，查看问答统计、对话趋势和热门问题。链接指向项目源码。',
    ...zhiyanChat,
    screenshots: [
      { src: zhiyanChat.screenshot, label: '校园问答对话' },
      { src: projectImage('知言-知识图谱管理.png'), label: '知识图谱管理' },
      { src: projectImage('知言-统计看板.png'), label: '问答统计看板' },
    ],
    techStack: [
      logo('Django', 'Dj', 'django'),
      logo('Python', 'Py', 'python'),
      logo('Vue 3', 'Vue', 'vuejs'),
      javascript,
    ],
    url: 'https://github.com/Qwykoshen/zhiyan',
  },
]
