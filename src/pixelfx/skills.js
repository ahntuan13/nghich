// Hiệu ứng riêng cho tuyệt kỹ ngũ hành (phím 1), mỗi hệ một hiệu ứng.
// core/ và fx/ trong thư mục này chép nguyên từ pixelfx (https://github.com/patch-gg/pixelfx, bản 5294518), xem LICENSE và NOTICE.md.
import { createFx } from './core/fx.js';
import * as spinSlash from './fx/melee/spin-slash.js';
import * as thorns from './fx/nature/thorns.js';
import * as iceSpikes from './fx/ice/ice-spikes.js';
import * as fireTornado from './fx/fire/fire-tornado.js';
import * as quake from './fx/nature/quake.js';

const METAL = ['#3a2408', '#7a5214', '#c08a22', '#f0c040', '#ffe890', '#fff8d8', '#ffffff'];
const EARTH = ['#140c08', '#241610', '#2e1e14', '#3a281a', '#4e3622', '#66482c', '#8e6a42', '#b8946a'];

// hiệu ứng lặp (lốc lửa): cho chạy `hold` giây rồi tắt dần, và báo với game như hiệu ứng một lần để game tự dọn
function timed(fx, hold) {
  return {
    meta: { ...fx.meta, loop: false, duration: hold + .3 }, options: fx.options,
    get t() { return fx.t; },
    update(dt) { fx.update(dt); if (fx.t >= hold) fx.stop(); },
    draw: (frame, layer) => fx.draw(frame, layer),
  };
}

// x, y: chân mục tiêu; dir: 1 đánh sang phải, -1 sang trái
const CAST = {
  kim: (x, y) => createFx(spinSlash, { x, y: y + 2, radius: 52, palette: METAL }),
  moc: (x, y, dir) => createFx(thorns, { x: x - 62 * dir, y: y + 4, flip: dir < 0 }),
  thuy: (x, y, dir) => createFx(iceSpikes, { x: x - 45 * dir, y: y + 4, flip: dir < 0, reach: 90 }),
  hoa: (x, y) => timed(createFx(fireTornado, { x, y: y + 4, height: 64 }), 1.4),
  tho: (x, y) => createFx(quake, { x, y: y + 2, reach: 70, palette: EARTH }),
};
export const skillFx = (element, x, y, dir) => CAST[element] && CAST[element](x, y, dir);
