/**
 * RimiNeko 萌系工具箱首页脚本 (home.js)
 * 1. 模块化工具注册表（预留扩展接口：后续新增工具只需往 TOOL_REGISTRY 添加配置或调用 window.RimiNekoHub.registerTool）
 * 2. 动态交互星空与萌系气泡粒子背景
 */

// ==========================================
// 1. 工具注册表（扩展新功能入口）
//    新增工具步骤：
//    1) 新建目录如 /new-tool/index.html（自动实现无 .html 干净网址）
//    2) 在下方 TOOL_REGISTRY 数组中添加一项配置即可自动生成首页卡片
// ==========================================
const TOOL_REGISTRY = [
  {
    id: 'chat',
    title: '聊天动画模拟器',
    badge: '热门常用',
    description: '自由配置角色头像、昵称与对话剧本，支持表情包连发、弹跳气泡动画与纯色绿幕抠图录屏。',
    tags: ['头像本地记忆', '弹跳气泡', '表情包连发', '绿幕抠图'],
    href: './chat/',
    pathLabel: '/chat/',
    theme: 'pink',
    ctaText: '进入工具',
    iconSvg: `<svg viewBox="0 0 64 64" fill="none">
      <rect x="6" y="10" width="38" height="28" rx="12" fill="#ffffff" stroke="#ff5c8a" stroke-width="3"/>
      <circle cx="19" cy="24" r="3" fill="#ff5c8a"/>
      <circle cx="29" cy="24" r="3" fill="#ff8da1"/>
      <circle cx="39" cy="24" r="3" fill="#ffb4c6"/>
      <rect x="22" y="28" width="36" height="24" rx="11" fill="#ff5c8a"/>
      <path d="M32 39 L37 44 L48 35" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="48" y="18" font-size="12" fill="#ffb703">✦</text>
    </svg>`
  },
  {
    id: 'stock',
    title: '股票走势模拟器',
    badge: '动画特效',
    description: '自定义折线走势节点与单步盈亏，自动演算账户本金变化，带粒子爆破、数字弹跳与绿幕录屏。',
    tags: ['自定义节点', '本金自动演算', '粒子特效', '绿幕抠图'],
    href: './stock/',
    pathLabel: '/stock/',
    theme: 'purple',
    ctaText: '进入工具',
    iconSvg: `<svg viewBox="0 0 64 64" fill="none">
      <rect x="8" y="10" width="48" height="44" rx="14" fill="#ffffff" stroke="#8b5cf6" stroke-width="3"/>
      <path d="M16 42 L26 32 L34 37 L48 21" stroke="#ff477e" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="48" cy="21" r="4.5" fill="#ff477e" stroke="#ffffff" stroke-width="2"/>
      <path d="M41 21 H48 V28" stroke="#ff477e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="15" y="23" font-size="11" fill="#f59e0b">★</text>
    </svg>`
  }
];

// ==========================================
// 2. 首页卡片渲染与对外扩展接口 (window.RimiNekoHub)
// ==========================================
const RimiNekoHub = {
  tools: [...TOOL_REGISTRY],

  /**
   * 动态注册一个新工具并重新渲染首页卡片
   * @param {Object} toolConfig - { id, title, badge, description, tags, href, pathLabel, theme, ctaText, iconSvg }
   */
  registerTool(toolConfig) {
    if (!toolConfig || !toolConfig.id || !toolConfig.href) return;
    const existsIdx = this.tools.findIndex(t => t.id === toolConfig.id);
    if (existsIdx >= 0) {
      this.tools[existsIdx] = { ...this.tools[existsIdx], ...toolConfig };
    } else {
      this.tools.push(toolConfig);
    }
    this.render();
  },

  render() {
    const grid = document.getElementById('toolsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    this.tools.forEach((tool, idx) => {
      const card = document.createElement('a');
      card.className = `tool-card theme-${tool.theme || 'pink'}`;
      card.href = tool.href;
      card.style.animationDelay = `${idx * 0.1}s`;

      const tagsHtml = (tool.tags || [])
        .map(tag => `<span class="card-tag">${tag}</span>`)
        .join('');

      card.innerHTML = `
        <div class="card-top-row">
          <div class="card-icon-box">
            ${tool.iconSvg || '<span>✨</span>'}
          </div>
          ${tool.badge ? `<span class="card-status-badge">${tool.badge}</span>` : ''}
        </div>
        <h2 class="card-title">${tool.title}</h2>
        <p class="card-desc">${tool.description || ''}</p>
        <div class="card-tags">${tagsHtml}</div>
        <div class="card-cta-row">
          <span class="card-path-hint">${tool.pathLabel || tool.href}</span>
          <span class="card-cta-btn">${tool.ctaText || '进入工具'} →</span>
        </div>
      `;

      grid.appendChild(card);
    });

    // 预留扩展新功能的展示占位卡
    const placeholder = document.createElement('div');
    placeholder.className = 'tool-card is-coming-soon';
    placeholder.style.animationDelay = `${this.tools.length * 0.1}s`;
    placeholder.innerHTML = `
      <div class="coming-soon-icon">✨</div>
      <h2 class="coming-soon-title">更多新功能开发中</h2>
      <p class="coming-soon-desc">已预留模块化扩展位，后续将陆续上线更多实用小工具，敬请期待~</p>
    `;
    grid.appendChild(placeholder);
  }
};

window.RimiNekoHub = RimiNekoHub;

// ==========================================
// 3. 动态交互背景引擎 (Canvas 飘落星芒、柔光气泡与鼠标微交互)
// ==========================================
class KawaiiBgCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: -999, y: -999 };
    this.colors = ['#ff85a1', '#ffb703', '#a78bfa', '#38bdf8', '#fb7185', '#34d399'];
    this.symbols = ['✦', '★', '♡', '✿', '·'];

    this.resize();
    this.initParticles();
    this.bindEvents();
    this.animate();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  initParticles() {
    const count = Math.min(Math.max(Math.floor(this.width / 32), 20), 48);
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push(this.createParticle(true));
    }
  }

  createParticle(randomY = false) {
    const isSymbol = Math.random() > 0.45;
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : this.height + 20,
      size: isSymbol ? (10 + Math.random() * 10) : (4 + Math.random() * 8),
      speedY: -(0.22 + Math.random() * 0.5),
      speedX: (Math.random() - 0.5) * 0.35,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.01 + Math.random() * 0.02,
      alpha: 0.25 + Math.random() * 0.45,
      color: this.colors[Math.floor(Math.random() * this.colors.length)],
      isSymbol,
      symbol: this.symbols[Math.floor(Math.random() * this.symbols.length)],
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.015
    };
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.resize();
      this.initParticles();
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
      this.mouse.x = -999;
      this.mouse.y = -999;
    });
  }

  animate() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.wobble += p.wobbleSpeed;
      p.x += p.speedX + Math.sin(p.wobble) * 0.25;
      p.y += p.speedY;
      p.rotation += p.rotSpeed;

      // 轻柔鼠标排斥互动
      const dx = p.x - this.mouse.x;
      const dy = p.y - this.mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0 && dist < 110) {
        const force = (110 - dist) / 110;
        p.x += (dx / dist) * force * 1.4;
        p.y += (dy / dist) * force * 1.4;
      }

      if (p.y < -30 || p.x < -40 || p.x > this.width + 40) {
        this.particles[i] = this.createParticle(false);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = p.alpha;
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);

      if (p.isSymbol) {
        this.ctx.fillStyle = p.color;
        this.ctx.font = `700 ${p.size}px "Fredoka", sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(p.symbol, 0, 0);
      } else {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        this.ctx.fillStyle = p.color;
        this.ctx.fill();
      }
      this.ctx.restore();
    }

    requestAnimationFrame(() => this.animate());
  }
}

document.addEventListener('DOMContentLoaded', () => {
  RimiNekoHub.render();
  new KawaiiBgCanvas('bgParticlesCanvas');
});
