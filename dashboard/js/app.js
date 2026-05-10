// Craft X Media — Main Application
const App = {
  canvas: null,
  init() {
    this.canvas = document.getElementById('officeCanvas');
    if (!this.canvas) return;
    // Size canvas to container
    const wrap = this.canvas.parentElement;
    this.canvas.width = wrap.clientWidth;
    this.canvas.height = wrap.clientHeight;
    ISO.init(this.canvas);
    UI.init();
    this.canvas.addEventListener('mousemove', e => this.onMouseMove(e));
    this.canvas.addEventListener('click', e => this.onClick(e));
    this.canvas.addEventListener('mouseleave', () => { Agents.setHovered(null); UI.hideTooltip(); this.canvas.style.cursor = 'default'; });
    window.addEventListener('resize', () => {
      this.canvas.width = wrap.clientWidth;
      this.canvas.height = wrap.clientHeight;
      ISO.resize();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { UI.closeDetail(); document.getElementById('modalOverlay').classList.remove('open'); }
    });
    this.render(0);
    console.log('🎯 Craft X Media HQ — Ready');
  },
  render(ts) {
    ISO.clear();
    Office.draw();
    Agents.draw(ts);
    requestAnimationFrame(t => this.render(t));
  },
  onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const agent = Agents.hitTest(e.clientX - rect.left, e.clientY - rect.top);
    if (agent) {
      this.canvas.style.cursor = 'pointer';
      Agents.setHovered(agent.id);
      UI.showTooltip(`${agent.emoji} ${agent.name}`, e.clientX, e.clientY);
    } else {
      this.canvas.style.cursor = 'default';
      Agents.setHovered(null);
      UI.hideTooltip();
    }
  },
  onClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const agent = Agents.hitTest(e.clientX - rect.left, e.clientY - rect.top);
    if (agent) UI.openDetail(agent.id);
  },
};
document.addEventListener('DOMContentLoaded', () => App.init());
