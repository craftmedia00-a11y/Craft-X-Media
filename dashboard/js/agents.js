// Craft X Media — Agent Characters v2 (Walking + Interaction)
const Agents = {
  hoveredAgent: null,
  selectedAgent: null,
  animFrame: 0,
  walkingAgents: {}, // agentId -> { path:[], step:0, phase:'toDirector'|'atDirector'|'returning'|'working', timer:0 }

  draw(timestamp) {
    this.animFrame = timestamp || 0;
    this.updateWalking();
    const sorted = [...CXM.agents].sort((a,b) => (a.currentX+a.currentY)-(b.currentX+b.currentY));
    sorted.forEach(a => this.drawAgent(a));
    this.drawConnections();
  },

  updateWalking() {
    Object.keys(this.walkingAgents).forEach(id => {
      const w = this.walkingAgents[id];
      const agent = getAgentById(id);
      if (!agent) return;

      if (w.phase === 'toDirector') {
        // Lerp toward Creative Director
        const tx = 4, ty = 3; // near director desk
        agent.currentX += (tx - agent.currentX) * 0.03;
        agent.currentY += (ty - agent.currentY) * 0.03;
        if (Math.abs(agent.currentX-tx)<0.15 && Math.abs(agent.currentY-ty)<0.15) {
          agent.currentX = tx; agent.currentY = ty;
          w.phase = 'atDirector'; w.timer = this.animFrame;
        }
      } else if (w.phase === 'atDirector') {
        // Wait 2 seconds at director's desk
        if (this.animFrame - w.timer > 2000) {
          w.phase = 'returning';
        }
      } else if (w.phase === 'returning') {
        agent.currentX += (agent.homeX - agent.currentX) * 0.04;
        agent.currentY += (agent.homeY - agent.currentY) * 0.04;
        if (Math.abs(agent.currentX-agent.homeX)<0.15 && Math.abs(agent.currentY-agent.homeY)<0.15) {
          agent.currentX = agent.homeX; agent.currentY = agent.homeY;
          w.phase = 'working'; w.timer = this.animFrame;
          agent.status = 'busy';
        }
      } else if (w.phase === 'working') {
        // Working for 5 seconds then done
        if (this.animFrame - w.timer > 5000) {
          agent.status = 'active';
          delete this.walkingAgents[id];
          // Add activity
          CXM.activities.unshift({
            agent: id, text: `${agent.name} görevi tamamladı ✅`, time: 'Az önce', type: 'task'
          });
          if (typeof UI !== 'undefined' && UI.refreshActivity) UI.refreshActivity();
        }
      }
    });
  },

  activateAgent(agentId) {
    if (agentId === 'creative-director' || this.walkingAgents[agentId]) return;
    const agent = getAgentById(agentId);
    if (!agent) return;
    this.walkingAgents[agentId] = { phase: 'toDirector', timer: this.animFrame };
    agent.status = 'busy';
    // Add activity
    CXM.activities.unshift({
      agent: agentId, text: `${agent.name} Creative Director'dan direktif alıyor...`, time: 'Şimdi', type: 'task'
    });
    if (typeof UI !== 'undefined' && UI.refreshActivity) UI.refreshActivity();
  },

  drawConnections() {
    const ctx = ISO.ctx;
    // Draw beam from walking agents to director
    Object.keys(this.walkingAgents).forEach(id => {
      const w = this.walkingAgents[id];
      const agent = getAgentById(id);
      if (!agent || w.phase === 'working') return;
      const dir = getAgentById('creative-director');
      const from = ISO.toScreen(agent.currentX, agent.currentY);
      const to = ISO.toScreen(dir.currentX, dir.currentY);
      ctx.save();
      ctx.globalAlpha = 0.15 + Math.sin(this.animFrame*0.005)*0.1;
      ctx.strokeStyle = agent.color;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4,4]);
      ctx.lineDashOffset = -this.animFrame * 0.05;
      ctx.beginPath(); ctx.moveTo(from.x, from.y-28); ctx.lineTo(to.x, to.y-28); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    });
  },

  drawAgent(agent) {
    const ctx = ISO.ctx;
    const {x,y} = ISO.toScreen(agent.currentX, agent.currentY);
    const isWalking = !!this.walkingAgents[agent.id];
    const wPhase = isWalking ? this.walkingAgents[agent.id].phase : null;

    // Idle/walk bob
    const bobSpeed = isWalking ? 0.008 : 0.002;
    const bobAmt = isWalking ? 3 : 1.5;
    const bob = Math.sin(this.animFrame * bobSpeed + agent.homeX*1.5) * bobAmt;
    const charY = y - 24 + bob;
    const isHovered = this.hoveredAgent === agent.id;
    const isSelected = this.selectedAgent === agent.id;

    // Shadow
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(x, y-1, 9, 4.5, 0, 0, Math.PI*2); ctx.fill(); ctx.restore();

    // Glow
    if (isHovered || isSelected || wPhase === 'atDirector') {
      ctx.save();
      const r = isSelected ? 26 : 20;
      const grd = ctx.createRadialGradient(x,charY,0,x,charY,r);
      grd.addColorStop(0, agent.color+'50'); grd.addColorStop(1,'transparent');
      ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(x,charY,r,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }

    // "Working" effect
    if (wPhase === 'working') {
      ctx.save(); ctx.globalAlpha = 0.3+Math.sin(this.animFrame*0.01)*0.2;
      // Rotating dots
      for (let i=0; i<3; i++) {
        const angle = this.animFrame*0.003 + i*(Math.PI*2/3);
        const dx = Math.cos(angle)*14, dy = Math.sin(angle)*7;
        ctx.fillStyle = agent.color;
        ctx.beginPath(); ctx.arc(x+dx, charY-8+dy, 2, 0, Math.PI*2); ctx.fill();
      }
      ctx.restore();
    }

    // Body
    const bw=12, bh=14;
    ctx.fillStyle = agent.color;
    ctx.beginPath(); ctx.roundRect(x-bw/2, charY-bh/2, bw, bh, 3); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.roundRect(x-bw/2, charY, bw, bh/2, [0,0,3,3]); ctx.fill();

    // Head
    const hr = 6;
    ctx.fillStyle = '#f0d0a8';
    ctx.beginPath(); ctx.arc(x, charY-bh/2-hr+2, hr, 0, Math.PI*2); ctx.fill();
    // Hair
    ctx.fillStyle = agent.id==='jarvis'?'#94A3B8':'#3a2828';
    ctx.beginPath(); ctx.arc(x, charY-bh/2-hr+1, hr, Math.PI, Math.PI*2); ctx.fill();
    // Eyes
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(x-2, charY-bh/2-hr+3, 1, 0, Math.PI*2);
    ctx.arc(x+2, charY-bh/2-hr+3, 1, 0, Math.PI*2);
    ctx.fill();

    // Jarvis antenna
    if (agent.id==='jarvis') {
      ctx.fillStyle='#06B6D4'; ctx.fillRect(x-4,charY-bh/2-hr+2,8,1.5);
      ctx.fillStyle='#94A3B8'; ctx.beginPath(); ctx.arc(x,charY-bh/2-hr-4,1.5,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='#94A3B8'; ctx.lineWidth=0.8;
      ctx.beginPath(); ctx.moveTo(x,charY-bh/2-hr-2); ctx.lineTo(x,charY-bh/2-hr+1); ctx.stroke();
    }

    // "At director" speech bubble
    if (wPhase === 'atDirector') {
      const bx = x+16, by = charY-20;
      ctx.fillStyle = 'rgba(10,15,30,0.9)';
      ctx.beginPath(); ctx.roundRect(bx-2,by-8,36,14,4); ctx.fill();
      ctx.strokeStyle = agent.color+'60'; ctx.lineWidth=0.5; ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.font='600 7px Inter'; ctx.textAlign='left';
      ctx.fillText('Direktif alıyor', bx+2, by+1);
    }

    // Name label
    const ly = charY - bh/2 - hr*2 - 6;
    const nm = agent.name.split(' ').pop();
    ctx.font = '600 8px Inter';
    const tw = ctx.measureText(nm).width;
    ctx.fillStyle = 'rgba(10,15,30,0.85)';
    ctx.beginPath(); ctx.roundRect(x-tw/2-5, ly-6, tw+10, 12, 3); ctx.fill();
    ctx.strokeStyle = agent.color+'50'; ctx.lineWidth=0.5; ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(nm, x, ly);

    // Status dot
    const sc = {active:'#10B981',busy:'#F59E0B',idle:'#475569'}[agent.status]||'#475569';
    ctx.fillStyle = sc;
    ctx.beginPath(); ctx.arc(x+tw/2+2, ly, 2.5, 0, Math.PI*2); ctx.fill();
    if (agent.status!=='idle') {
      ctx.save(); ctx.globalAlpha = 0.3+Math.sin(this.animFrame*0.004)*0.2;
      ctx.beginPath(); ctx.arc(x+tw/2+2, ly, 4.5, 0, Math.PI*2);
      ctx.fillStyle = sc; ctx.fill(); ctx.restore();
    }

    // Emoji
    ctx.font = '10px serif'; ctx.textAlign='center';
    ctx.fillText(agent.emoji, x, charY+bh/2+8);
  },

  hitTest(mx, my) {
    for (const a of CXM.agents) {
      const {x,y} = ISO.toScreen(a.currentX, a.currentY);
      if (Math.sqrt((mx-x)**2+(my-(y-24))**2) < 18) return a;
    }
    return null;
  },
  setHovered(id) { this.hoveredAgent = id; },
  setSelected(id) { this.selectedAgent = id; },
};
