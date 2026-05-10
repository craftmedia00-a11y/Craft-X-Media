// Craft X Media — Isometric Engine v2 (Bigger office)
const ISO = {
  TILE_W: 52, TILE_H: 26,
  GRID_W: 16, GRID_H: 12,
  offsetX: 0, offsetY: 0,

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
  },
  resize() {
    this.canvas.width = this.canvas.parentElement.clientWidth;
    this.canvas.height = this.canvas.parentElement.clientHeight;
    this.offsetX = this.canvas.width / 2;
    this.offsetY = this.canvas.height / 2 - (this.GRID_H * this.TILE_H) / 2 + 30;
  },
  toScreen(gx, gy) {
    return {
      x: (gx - gy) * (this.TILE_W / 2) + this.offsetX,
      y: (gx + gy) * (this.TILE_H / 2) + this.offsetY
    };
  },
  toGrid(px, py) {
    const sx = px - this.offsetX, sy = py - this.offsetY;
    return { x: Math.round((sx/(this.TILE_W/2) + sy/(this.TILE_H/2))/2), y: Math.round((sy/(this.TILE_H/2) - sx/(this.TILE_W/2))/2) };
  },
  clear() { this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); },

  drawTile(gx, gy, fill, stroke) {
    const {x,y} = this.toScreen(gx,gy), ctx = this.ctx, hw = this.TILE_W/2, hh = this.TILE_H/2;
    ctx.beginPath(); ctx.moveTo(x,y-hh); ctx.lineTo(x+hw,y); ctx.lineTo(x,y+hh); ctx.lineTo(x-hw,y); ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=0.5;ctx.stroke();}
  },
};
