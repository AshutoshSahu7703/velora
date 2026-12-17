// Generates a tinted garment illustration so the store works without real photos.
const SHAPES = {
  tshirt: '<path d="M95 40 L60 55 L20 100 L50 130 L75 110 L75 360 L225 360 L225 110 L250 130 L280 100 L240 55 L205 40 Q150 75 95 40 Z"/>',
  shirt: '<path d="M95 40 L60 55 L20 100 L50 130 L75 110 L75 360 L225 360 L225 110 L250 130 L280 100 L240 55 L205 40 L150 95 Z"/><path d="M95 40 L150 95 L125 105 L90 60 Z M205 40 L150 95 L175 105 L210 60 Z" class="d"/><path d="M150 95 V360" class="l"/>',
  hoodie: '<path d="M100 45 L55 60 L15 250 L55 262 L80 150 L80 360 L220 360 L220 150 L245 262 L285 250 L245 60 L200 45 Q150 95 100 45 Z"/><path d="M100 45 Q150 -8 200 45 Q150 100 100 45 Z" class="d"/><path d="M105 290 H195 L205 335 H95 Z" class="d"/>',
  pants: '<path d="M90 40 L210 40 L228 360 L160 360 L150 135 L140 360 L72 360 Z"/><path d="M90 62 H210" class="l"/>',
  jacket: '<path d="M100 45 L55 60 L15 270 L55 282 L80 160 L80 360 L220 360 L220 160 L245 282 L285 270 L245 60 L200 45 L150 80 Z"/><path d="M100 45 L150 80 L150 360 M200 45 L150 80" class="l"/><path d="M100 45 L150 80 L128 95 L88 62 Z M200 45 L150 80 L172 95 L212 62 Z" class="d"/>',
};
export function image(req, res) {
  const shape = SHAPES[req.params.type] || SHAPES.tshirt;
  const hex = /^[0-9a-f]{6}$/i.test(req.params.hex) ? req.params.hex : '111111';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3f3f6"/><stop offset="1" stop-color="#dcdce4"/></linearGradient><linearGradient id="s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient><style>.g path{fill:#${hex};stroke:rgba(0,0,0,.35);stroke-width:2;stroke-linejoin:round}.g .d{fill:rgba(0,0,0,.18)}.g .l{fill:none;stroke:rgba(0,0,0,.3);stroke-width:2}</style></defs><rect width="300" height="400" fill="url(#b)"/><ellipse cx="150" cy="378" rx="95" ry="9" fill="rgba(0,0,0,.12)"/><g class="g">${shape}</g><g style="mix-blend-mode:soft-light" opacity=".9"><rect width="300" height="400" fill="url(#s)"/></g></svg>`;
  res.set({ 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=604800', 'Cross-Origin-Resource-Policy': 'cross-origin' }).send(svg);
}
