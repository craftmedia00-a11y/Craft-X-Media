// Craft X Media — UI v2 (Agent Execution Panel)
const UI = {
  init() {
    this.createParticles();
    this.buildNavPills();
    this.buildStatsRow();
    this.buildAgentCards();
    this.buildActivityList();
    this.buildPartnerList();
    this.buildAlerts();
    this.setupStandup();
    this.setupDetailPanel();
    this.updateClock();
    setInterval(() => this.updateClock(), 1000);
    document.getElementById('alertBadge').textContent = CXM.finance.expiredContracts;
  },

  createParticles() {
    const c = document.getElementById('particles');
    for (let i=0;i<35;i++) {
      const p = document.createElement('div'); p.className='particle';
      p.style.left=Math.random()*100+'%';
      p.style.animationDuration=(8+Math.random()*15)+'s';
      p.style.animationDelay=Math.random()*10+'s';
      p.style.width=p.style.height=(1+Math.random()*2)+'px';
      c.appendChild(p);
    }
  },

  buildNavPills() {
    const c = document.getElementById('navPills');
    CXM.agents.forEach(a => {
      const pill = document.createElement('div');
      pill.className='nav-pill'; pill.dataset.id=a.id;
      pill.innerHTML=`<span class="status-dot ${a.status}" style="background:${a.color};box-shadow:0 0 6px ${a.color}"></span>${a.emoji} ${a.name.split(' ').pop()}`;
      pill.onclick = () => this.openDetail(a.id);
      c.appendChild(pill);
    });
  },

  buildStatsRow() {
    const c = document.getElementById('statsRow');
    const stats = [
      {label:'Aylık Gelir',value:'514.000 TL',cls:'green',icon:'💰',sub:'Yıllık: 6.168.000 TL'},
      {label:'Aktif Partner',value:'16',cls:'purple',icon:'👥',sub:'Ortalama: 32.125 TL/ay'},
      {label:'Memnuniyet',value:'8.4/10',cls:'yellow',icon:'⭐',sub:'Genel ortalama'},
      {label:'Sözleşme Uyarı',value:'5',cls:'red',icon:'🚨',sub:'4 dolmuş · 1 yaklaşan'},
      {label:'Upsell Potansiyeli',value:'330K TL',cls:'green',icon:'📈',sub:'11 partner · Reklam yönetimi'},
    ];
    stats.forEach((s,i) => {
      const card = document.createElement('div'); card.className='stat-card';
      card.style.setProperty('--beam-color',['var(--green)','var(--purple)','var(--yellow)','var(--red)','var(--green)'][i]);
      card.innerHTML=`<div class="stat-label">${s.label}</div><div class="stat-value ${s.cls}">${s.value}</div><div class="stat-sub">${s.sub}</div><div class="stat-icon">${s.icon}</div>`;
      c.appendChild(card);
    });
  },

  buildAgentCards() {
    const c = document.getElementById('agentCards');
    CXM.agents.slice(0,5).forEach((a,i) => {
      const card = document.createElement('div');
      card.className='agent-card'; card.style.setProperty('--agent-color',a.color);
      const sl = {active:'Aktif',busy:'Meşgul',idle:'Beklemede'};
      card.innerHTML=`
        <div class="agent-card-top">
          <div class="agent-avatar" style="background:${a.color}15">${a.emoji}</div>
          <div><div class="agent-name" style="color:${a.color}">${a.name}</div><div class="agent-role">${a.shortDesc}</div></div>
          <span class="agent-status-badge ${a.status}">${sl[a.status]}</span>
        </div>
        <div class="agent-desc">${a.fullDesc}</div>`;
      card.onclick = () => this.openDetail(a.id);
      c.appendChild(card);
    });
  },

  buildActivityList() {
    const c = document.getElementById('activityList'); c.innerHTML='';
    CXM.activities.slice(0,10).forEach((act,i) => {
      const ag = getAgentById(act.agent);
      const item = document.createElement('div');
      item.className='activity-item'; item.style.animationDelay=(i*0.06)+'s';
      item.innerHTML=`<span class="activity-dot" style="background:${ag?.color||'#666'}"></span>
        <div class="activity-content"><div class="activity-text ${act.type==='alert'?'alert':''}">${ag?.emoji||''} ${act.text}</div><div class="activity-time">${act.time}</div></div>`;
      c.appendChild(item);
    });
  },

  refreshActivity() { this.buildActivityList(); },

  buildPartnerList() {
    const c = document.getElementById('partnerList');
    const order = {expired:0,warning:1,safe:2};
    [...CXM.partners].sort((a,b) => order[a.status]-order[b.status]).forEach(p => {
      const row = document.createElement('div'); row.className='partner-row';
      const st = {safe:'Güvende',expired:'Dolmuş',warning:'Yaklaşıyor'}[p.status];
      row.innerHTML=`<div class="partner-name">${p.name}</div><div class="partner-amount">${formatCurrency(p.monthly)}</div><div><span class="partner-badge ${p.status}">${st}</span></div><div class="partner-sat">⭐ ${p.satisfaction}</div>`;
      c.appendChild(row);
    });
  },

  buildAlerts() {
    const c = document.getElementById('alertList');
    getPartnersByStatus('expired').forEach(p => {
      const d = document.createElement('div'); d.className='alert-card';
      d.innerHTML=`<div class="alert-card-title" style="color:var(--red)">❌ ${p.name}</div><div class="alert-card-detail">${formatCurrency(p.monthly)}/ay · ⭐${p.satisfaction} · ${p.daysExpired} gün geçmiş</div>`;
      c.appendChild(d);
    });
    getPartnersByStatus('warning').forEach(p => {
      const d = document.createElement('div'); d.className='alert-card warning';
      d.innerHTML=`<div class="alert-card-title" style="color:var(--yellow)">⚠️ ${p.name}</div><div class="alert-card-detail">${formatCurrency(p.monthly)}/ay · ${p.daysLeft} gün kaldı</div>`;
      c.appendChild(d);
    });
    const u = document.createElement('div'); u.className='alert-card info';
    u.innerHTML=`<div class="alert-card-title" style="color:var(--green)">💰 Upsell Fırsatı — 330.000 TL/ay potansiyel</div><div class="alert-card-detail">11 partner reklam yönetimi almıyor</div>`;
    c.appendChild(u);
  },

  // ─── STANDUP ───
  setupStandup() {
    const btn = document.getElementById('standupBtn');
    const ov = document.getElementById('modalOverlay');
    btn.onclick = () => { this.fillModal(); ov.classList.add('open'); };
    ov.onclick = e => { if(e.target===ov) ov.classList.remove('open'); };
    document.addEventListener('keydown', e => { if(e.key==='Escape') ov.classList.remove('open'); });
  },

  fillModal() {
    const c = document.getElementById('modalContent');
    const exp = getPartnersByStatus('expired'), warn = getPartnersByStatus('warning');
    c.innerHTML=`
      <div class="modal-stats">
        <div class="modal-stat"><div class="n" style="color:var(--green)">${formatCurrency(CXM.finance.monthlyRevenue)}</div><div class="l">Aylık Gelir</div></div>
        <div class="modal-stat"><div class="n" style="color:var(--purple)">${CXM.finance.totalPartners}</div><div class="l">Partner</div></div>
        <div class="modal-stat"><div class="n" style="color:var(--yellow)">${CXM.finance.avgSatisfaction}</div><div class="l">Memnuniyet</div></div>
        <div class="modal-stat"><div class="n" style="color:var(--green)">${formatCurrency(CXM.finance.upsellPotential)}</div><div class="l">Upsell</div></div>
      </div>
      <div class="modal-section-title" style="color:var(--red)">🚨 Sözleşmesi Dolmuş (${exp.length})</div>
      ${exp.map(p=>`<div class="modal-card exp"><div><div class="nm">${p.name}</div><div class="dt">${formatCurrency(p.monthly)}/ay</div></div><div class="dt" style="color:var(--red)">${p.daysExpired} gün</div></div>`).join('')}
      <div class="modal-section-title" style="color:var(--yellow)">⚠️ Yaklaşan (${warn.length})</div>
      ${warn.map(p=>`<div class="modal-card warn"><div><div class="nm">${p.name}</div><div class="dt">${formatCurrency(p.monthly)}/ay</div></div><div class="dt" style="color:var(--yellow)">${p.daysLeft} gün</div></div>`).join('')}`;
  },

  // ─── AGENT DETAIL + EXECUTION PANEL ───
  setupDetailPanel() {
    document.getElementById('detailClose').onclick = () => this.closeDetail();
  },

  openDetail(agentId) {
    const a = getAgentById(agentId);
    if (!a) return;
    Agents.setSelected(agentId);
    document.querySelectorAll('.nav-pill').forEach(p => p.classList.toggle('selected', p.dataset.id===agentId));

    const c = document.getElementById('detailContent');
    const isCD = a.id === 'creative-director';
    const statusMap = {active:'● Aktif',busy:'● Meşgul',idle:'● Beklemede'};
    const statusColorMap = {active:'var(--green)',busy:'var(--yellow)',idle:'var(--text-muted)'};

    c.innerHTML=`
      <div class="detail-header">
        <div class="detail-emoji" style="border:2px solid ${a.color}30">${a.emoji}</div>
        <div><div class="detail-name" style="color:${a.color}">${a.name}</div><div class="detail-short">${a.shortDesc}</div></div>
      </div>

      <!-- EXECUTION PANEL -->
      <div class="exec-panel" style="border-color:${a.color}30">
        <div class="exec-title">${isCD ? '🎯 Komut Merkezi' : '▶️ Ajanı Çalıştır'}</div>
        ${!isCD ? `<button class="exec-activate-btn" style="background:${a.color}" onclick="UI.activateFromPanel('${a.id}')">
          ▶ Çalıştır — Direktif Al
        </button>
        <div class="exec-hint">Ajan Creative Director'a gidip direktif alacak, sonra çalışmaya başlayacak.</div>` : ''}
        <div class="exec-cmd-title">💬 Komut Gönder:</div>
        <div class="exec-input-wrap">
          <input type="text" class="exec-input" id="cmdInput" placeholder="Komut yaz..." />
          <button class="exec-send" onclick="UI.copyCommand('${a.id}')">📋 Kopyala</button>
        </div>
        <div class="exec-examples-title">🔗 Örnek Komutlar:</div>
        <div class="exec-examples">
          ${a.commands.map(cmd => `<button class="exec-example-btn" onclick="document.getElementById('cmdInput').value='${cmd.replace(/'/g,"\\'")}'">
            ${cmd}
          </button>`).join('')}
        </div>
      </div>

      <div class="detail-section"><div class="detail-section-title">Durum</div>
        <div class="detail-stats">
          <div class="detail-stat"><div class="lb">Durum</div><div class="vl" style="font-size:13px;color:${statusColorMap[a.status]}">${statusMap[a.status]}</div></div>
          <div class="detail-stat"><div class="lb">Oda</div><div class="vl" style="font-size:13px;color:${a.color}">${a.room.toUpperCase()}</div></div>
        </div>
      </div>

      <div class="detail-section"><div class="detail-section-title">Sorumluluklar</div>
        <ul class="detail-list">${a.responsibilities.map(r=>`<li>${r}</li>`).join('')}</ul>
      </div>

      <div class="detail-section"><div class="detail-section-title">📖 Ajan Talimatları (CLAUDE.md)</div>
        <div class="exec-claude-md">${a.claudeMd}</div>
      </div>`;

    document.getElementById('detailPanel').classList.add('open');
  },

  activateFromPanel(agentId) {
    Agents.activateAgent(agentId);
    // Update button to show "running"
    const btn = document.querySelector('.exec-activate-btn');
    if (btn) {
      btn.textContent = '⏳ Direktif alınıyor...';
      btn.disabled = true;
      btn.style.opacity = '0.6';
    }
  },

  copyCommand(agentId) {
    const input = document.getElementById('cmdInput');
    const val = input.value.trim();
    if (!val) return;
    const agent = getAgentById(agentId);
    const fullCmd = `Merhaba. ${agent.name} olarak devreye gir.\n\n${val}`;
    navigator.clipboard.writeText(fullCmd).then(() => {
      const btn = document.querySelector('.exec-send');
      btn.textContent = '✅ Kopyalandı!';
      setTimeout(() => { btn.textContent = '📋 Kopyala'; }, 2000);
    });
    // Also activate the agent visually
    if (agentId !== 'creative-director') {
      Agents.activateAgent(agentId);
    }
  },

  closeDetail() {
    document.getElementById('detailPanel').classList.remove('open');
    Agents.setSelected(null);
    document.querySelectorAll('.nav-pill').forEach(p => p.classList.remove('selected'));
  },

  updateClock() {
    const el = document.getElementById('clock');
    const now = new Date();
    el.textContent = now.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})+' · '+now.toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
  },

  showTooltip(t,x,y) {
    const tt = document.getElementById('tooltip');
    tt.textContent=t; tt.style.left=(x+15)+'px'; tt.style.top=(y-10)+'px'; tt.classList.add('visible');
  },
  hideTooltip() { document.getElementById('tooltip').classList.remove('visible'); },
};
