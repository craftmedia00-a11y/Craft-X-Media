// Craft X Media — Office v2 (Room-based layout)
const Office = {
  WALL_H: 60,

  draw() {
    this.drawFloor();
    this.drawRooms();
    this.drawFurniture();
  },

  drawFloor() {
    for (let gx = 0; gx < ISO.GRID_W; gx++) {
      for (let gy = 0; gy < ISO.GRID_H; gy++) {
        const c = (gx+gy)%2===0 ? '#1e1e30' : '#1a1a2c';
        ISO.drawTile(gx, gy, c, 'rgba(255,255,255,0.015)');
      }
    }
  },

  drawRooms() {
    const ctx = ISO.ctx;
    CXM.rooms.forEach(room => {
      // Room floor highlight
      for (let gx = room.x; gx < room.x+room.w; gx++) {
        for (let gy = room.y; gy < room.y+room.h; gy++) {
          ISO.drawTile(gx, gy, room.color+'08', room.color+'12');
        }
      }
      // Room walls (back edge)
      this.drawRoomWall(room, ctx);
      // Room label
      const center = ISO.toScreen(room.x + room.w/2, room.y + room.h/2);
      ctx.save(); ctx.globalAlpha = 0.12;
      ctx.font = '600 8px JetBrains Mono'; ctx.textAlign = 'center';
      ctx.fillStyle = room.color;
      ctx.fillText(room.label, center.x, center.y + 4);
      ctx.restore();
    });
  },

  drawRoomWall(room, ctx) {
    const h = 40;
    // Back wall segments (gy = room.y)
    for (let gx = room.x; gx < room.x + room.w; gx++) {
      const p = ISO.toScreen(gx, room.y);
      const pn = ISO.toScreen(gx+1, room.y);
      const hh = ISO.TILE_H/2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y-hh); ctx.lineTo(p.x, p.y-hh-h);
      ctx.lineTo(pn.x, pn.y-hh-h); ctx.lineTo(pn.x, pn.y-hh);
      ctx.closePath();
      if (room.hasGlassWall) {
        ctx.fillStyle = room.color+'15';
        ctx.fill();
        ctx.strokeStyle = room.color+'40';
        ctx.lineWidth = 0.8; ctx.stroke();
        // Glass reflection lines
        ctx.strokeStyle = room.color+'20'; ctx.lineWidth = 0.3;
        const mx = (p.x+pn.x)/2;
        ctx.beginPath(); ctx.moveTo(mx, p.y-hh-h+5); ctx.lineTo(mx, p.y-hh-3); ctx.stroke();
      } else {
        ctx.fillStyle = '#2d2d42'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 0.5; ctx.stroke();
      }
    }
    // Left wall segments (gx = room.x)
    for (let gy = room.y; gy < room.y + room.h; gy++) {
      const p = ISO.toScreen(room.x, gy);
      const pn = ISO.toScreen(room.x, gy+1);
      const hh = ISO.TILE_H/2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y-hh); ctx.lineTo(p.x, p.y-hh-h);
      ctx.lineTo(pn.x, pn.y-hh-h); ctx.lineTo(pn.x, pn.y-hh);
      ctx.closePath();
      if (room.hasGlassWall) {
        ctx.fillStyle = room.color+'10'; ctx.fill();
        ctx.strokeStyle = room.color+'30'; ctx.lineWidth = 0.8; ctx.stroke();
      } else {
        ctx.fillStyle = '#28283d'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.03)'; ctx.lineWidth = 0.5; ctx.stroke();
      }
    }
    // Door opening indicator
    const doorGx = room.x + Math.floor(room.w/2);
    const doorP = ISO.toScreen(doorGx, room.y + room.h);
    ctx.fillStyle = room.color+'30';
    ctx.beginPath();
    ctx.arc(doorP.x, doorP.y, 4, 0, Math.PI*2);
    ctx.fill();
  },

  drawFurniture() {
    const ctx = ISO.ctx;
    const items = [];
    // Agent desks
    CXM.agents.forEach(a => items.push({type:'desk', gx:a.homeX, gy:a.homeY, color:a.color, agentId:a.id}));
    // Meeting table
    items.push({type:'meeting', gx:7.5, gy:2.5});
    // Extras
    items.push({type:'plant', gx:0, gy:0});
    items.push({type:'plant', gx:15, gy:0});
    items.push({type:'plant', gx:0, gy:11});
    items.push({type:'plant', gx:7, gy:6});
    items.push({type:'coffee', gx:8, gy:6});
    items.push({type:'couch', gx:8, gy:8});
    items.push({type:'server', gx:15, gy:6});
    // Whiteboards
    items.push({type:'whiteboard', gx:3, gy:1, color:'#8B5CF6'});
    items.push({type:'whiteboard', gx:12, gy:1, color:'#3B82F6'});
    items.push({type:'whiteboard', gx:3, gy:6, color:'#10B981'});

    items.sort((a,b) => (a.gx+a.gy)-(b.gx+b.gy));
    items.forEach(item => {
      switch(item.type) {
        case 'desk': this.drawDesk(item.gx, item.gy, item.color, item.agentId); break;
        case 'meeting': this.drawMeetingTable(item.gx, item.gy); break;
        case 'plant': this.drawPlant(item.gx, item.gy); break;
        case 'coffee': this.drawCoffee(item.gx, item.gy); break;
        case 'couch': this.drawCouch(item.gx, item.gy); break;
        case 'server': this.drawServer(item.gx, item.gy); break;
        case 'whiteboard': this.drawWhiteboard(item.gx, item.gy, item.color); break;
      }
    });
  },

  drawDesk(gx, gy, color, agentId) {
    const ctx = ISO.ctx;
    const {x,y} = ISO.toScreen(gx, gy);
    const hw = ISO.TILE_W/2, hh = ISO.TILE_H/2;
    const isDirector = agentId === 'creative-director';
    const deskH = 12;
    const scale = isDirector ? 1.1 : 0.85;

    // Desk glow on floor
    ctx.save(); ctx.globalAlpha = 0.08;
    const grd = ctx.createRadialGradient(x,y,0,x,y,25*scale);
    grd.addColorStop(0, color); grd.addColorStop(1,'transparent');
    ctx.fillStyle = grd; ctx.fillRect(x-30,y-30,60,60);
    ctx.restore();

    // Desk top
    ctx.beginPath();
    ctx.moveTo(x, y-hh*scale-deskH);
    ctx.lineTo(x+hw*scale*0.85, y-deskH+hh*scale*0.5);
    ctx.lineTo(x, y+hh*scale*0.5-deskH+hh*scale*0.15);
    ctx.lineTo(x-hw*scale*0.85, y-deskH+hh*scale*0.5);
    ctx.closePath();
    ctx.fillStyle = '#3d3555'; ctx.fill();
    ctx.strokeStyle = color+'40'; ctx.lineWidth = 0.8; ctx.stroke();

    // Desk front
    ctx.beginPath();
    ctx.moveTo(x+hw*scale*0.85, y-deskH+hh*scale*0.5);
    ctx.lineTo(x+hw*scale*0.85, y+hh*scale*0.5);
    ctx.lineTo(x, y+hh*scale*0.5+hh*scale*0.15);
    ctx.lineTo(x, y+hh*scale*0.5-deskH+hh*scale*0.15);
    ctx.closePath();
    ctx.fillStyle = '#322c48'; ctx.fill();

    // Desk side
    ctx.beginPath();
    ctx.moveTo(x-hw*scale*0.85, y-deskH+hh*scale*0.5);
    ctx.lineTo(x-hw*scale*0.85, y+hh*scale*0.5);
    ctx.lineTo(x, y+hh*scale*0.5+hh*scale*0.15);
    ctx.lineTo(x, y+hh*scale*0.5-deskH+hh*scale*0.15);
    ctx.closePath();
    ctx.fillStyle = '#2d2740'; ctx.fill();

    // Monitor(s)
    const monY = y-deskH-16;
    if (isDirector) {
      // Two monitors
      ctx.fillStyle = '#111827'; ctx.fillRect(x-15, monY-10, 13, 10);
      ctx.strokeStyle = color; ctx.lineWidth = 0.8; ctx.strokeRect(x-15, monY-10, 13, 10);
      ctx.fillStyle = color+'25'; ctx.fillRect(x-14, monY-9, 11, 8);
      ctx.fillStyle = '#111827'; ctx.fillRect(x+2, monY-10, 13, 10);
      ctx.strokeStyle = color; ctx.strokeRect(x+2, monY-10, 13, 10);
      ctx.fillStyle = color+'25'; ctx.fillRect(x+3, monY-9, 11, 8);
      ctx.fillStyle = '#3d3555'; ctx.fillRect(x-2, monY, 4, 3);
    } else {
      ctx.fillStyle = '#111827'; ctx.fillRect(x-8, monY-10, 16, 10);
      ctx.strokeStyle = color; ctx.lineWidth = 0.8; ctx.strokeRect(x-8, monY-10, 16, 10);
      ctx.fillStyle = color+'20'; ctx.fillRect(x-7, monY-9, 14, 8);
      ctx.fillStyle = '#3d3555'; ctx.fillRect(x-1, monY, 3, 3);
    }

    // Accent strip
    ctx.strokeStyle = color+'50'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x-hw*scale*0.85, y-deskH+hh*scale*0.5);
    ctx.lineTo(x, y-hh*scale-deskH); ctx.stroke();
  },

  drawMeetingTable(gx, gy) {
    const ctx = ISO.ctx; const {x,y} = ISO.toScreen(gx,gy);
    ctx.beginPath(); ctx.ellipse(x,y-10,30,16,0,0,Math.PI*2);
    ctx.fillStyle = '#3d3555'; ctx.fill();
    ctx.strokeStyle = '#8B5CF640'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x,y,30,16,0,0,Math.PI);
    ctx.lineTo(x-30,y-10);
    ctx.ellipse(x,y-10,30,16,0,Math.PI,Math.PI*2,true);
    ctx.closePath(); ctx.fillStyle = '#322c48'; ctx.fill();
    ctx.fillStyle = '#8B5CF630'; ctx.font = '7px JetBrains Mono';
    ctx.textAlign = 'center'; ctx.fillText('CXM', x, y-8);
  },

  drawPlant(gx, gy) {
    const ctx = ISO.ctx; const {x,y} = ISO.toScreen(gx,gy);
    ctx.fillStyle = '#5a3f2a';
    ctx.beginPath(); ctx.moveTo(x-5,y-4); ctx.lineTo(x+5,y-4); ctx.lineTo(x+3,y+1); ctx.lineTo(x-3,y+1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2d8a5e'; ctx.beginPath(); ctx.ellipse(x,y-12,7,5,-0.3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#34a06b'; ctx.beginPath(); ctx.ellipse(x+2,y-16,5,4,0.4,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#3ab877'; ctx.beginPath(); ctx.ellipse(x-1,y-18,4,3,-0.2,0,Math.PI*2); ctx.fill();
  },

  drawCoffee(gx, gy) {
    const ctx = ISO.ctx; const {x,y} = ISO.toScreen(gx,gy);
    ctx.beginPath(); ctx.moveTo(x-10,y-8); ctx.lineTo(x+10,y-14); ctx.lineTo(x+16,y-8); ctx.lineTo(x-4,y-2); ctx.closePath();
    ctx.fillStyle = '#4a3828'; ctx.fill();
    ctx.fillStyle = '#111827'; ctx.fillRect(x-2,y-22,8,12);
    ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.arc(x+2,y-18,1.5,0,Math.PI*2); ctx.fill();
  },

  drawCouch(gx, gy) {
    const ctx = ISO.ctx; const {x,y} = ISO.toScreen(gx,gy);
    ctx.beginPath(); ctx.moveTo(x-16,y-6); ctx.lineTo(x+16,y-14); ctx.lineTo(x+24,y-8); ctx.lineTo(x-8,y); ctx.closePath();
    ctx.fillStyle = '#4a2d5c'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x-16,y-6); ctx.lineTo(x-16,y-14); ctx.lineTo(x+16,y-22); ctx.lineTo(x+16,y-14); ctx.closePath();
    ctx.fillStyle = '#3d2250'; ctx.fill();
  },

  drawServer(gx, gy) {
    const ctx = ISO.ctx; const {x,y} = ISO.toScreen(gx,gy);
    ctx.fillStyle = '#111827'; ctx.fillRect(x-6,y-32,14,28);
    ctx.strokeStyle = '#333'; ctx.lineWidth = 0.5; ctx.strokeRect(x-6,y-32,14,28);
    for (let i=0;i<3;i++) {
      ctx.fillStyle = '#1e1e30'; ctx.fillRect(x-4,y-30+i*8,10,6);
      ctx.fillStyle = i<2?'#10B981':'#3B82F6';
      ctx.beginPath(); ctx.arc(x+5,y-27+i*8,1.2,0,Math.PI*2); ctx.fill();
    }
  },

  drawWhiteboard(gx, gy, color) {
    const ctx = ISO.ctx; const {x,y} = ISO.toScreen(gx,gy);
    const wY = y-ISO.TILE_H/2-40;
    ctx.fillStyle = '#e8e8e8'; ctx.fillRect(x-12,wY+10,24,16);
    ctx.strokeStyle = '#555'; ctx.lineWidth = 0.8; ctx.strokeRect(x-12,wY+10,24,16);
    ctx.fillStyle = color; ctx.fillRect(x-8,wY+14,6,2);
    ctx.fillStyle = color+'80'; ctx.fillRect(x-8,wY+18,10,2);
    ctx.fillStyle = color+'50'; ctx.fillRect(x+2,wY+14,8,2);
  },
};
