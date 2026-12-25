//! Every problem as a small simulation. None of them knows the textbook formula: they step forces, fields and rays, and report what happened.
use core::ptr::addr_of_mut;
mod labs;
const G: f64 = 9.8;
struct Sim { kind: u32, p: [f64; 8], x: [f64; 24], t: f64, done: bool, got: f64, verdict: f64, trace: f64, field: Vec<f32>, vel: Vec<f32>, out: [f64; 32], seed: u32 }
static mut S: Option<Sim> = None;
fn s() -> &'static mut Sim { unsafe { (*addr_of_mut!(S)).get_or_insert_with(|| Sim { kind: 0, p: [0.0; 8], x: [0.0; 24], t: 0.0, done: false, got: 0.0, verdict: 0.0, trace: 0.0, field: vec![0.0; 24000], vel: vec![0.0; 24000], out: [0.0; 32], seed: 9 }) } }
fn rad(d: f64) -> f64 { d.to_radians() }
impl Sim {
    fn rand(&mut self) -> f64 { self.seed ^= self.seed << 13; self.seed ^= self.seed >> 17; self.seed ^= self.seed << 5; self.seed as f64 / u32::MAX as f64 }
    fn finish(&mut self, got: f64) { self.done = true; self.got = got; }
    fn open(&mut self) {
        self.x = [0.0; 24]; self.t = 0.0; self.done = false; self.got = 0.0; self.verdict = 0.0; self.trace = 0.0; self.seed = 9; let p = self.p; let x = &mut self.x;
        match self.kind {
            0 => { x[1] = p[2]; x[2] = p[0] * rad(p[1]).cos(); x[3] = p[0] * rad(p[1]).sin(); self.trace = x[1]; }
            2 => { self.trace = 0.0; }
            3 => { x[0] = p[1]; x[1] = p[0]; self.trace = x[0]; }
            6 => { x[1] = p[7]; }
            8 => { x[0] = -1.0; x[1] = p[7]; self.trace = p[7]; } // x0 is the stage, x1 the height on the ramp
            9 => { x[0] = -3.0; x[1] = 3.0 * if p[3] < 0.0 { 0.6 } else { 0.2 }; x[2] = p[2]; x[3] = p[3]; }
            10 => { x[2] = p[1]; x[4] = -3.0; }
            12 => { x[0] = rad(p[1]); self.trace = p[1]; }
            13 => { x[0] = p[2]; self.trace = p[2]; }
            14 => { for v in self.field.iter_mut() { *v = 0.0; } for v in self.vel.iter_mut() { *v = 0.0; } }
            15 => { x[0] = -120.0; x[1] = 120.0; x[4] = -1.0; }
            17 => { x[0] = 0.12; }
            18 => { x[0] = 1.0; for i in 0..3000 { let a = [self.rand(), self.rand(), self.rand()]; for j in 0..3 { self.field[i * 3 + j] = a[j] as f32; } let (u, v, w, z) = (self.rand().max(1e-9), self.rand(), self.rand().max(1e-9), self.rand()); let (r1, r2) = ((-2.0 * u.ln()).sqrt(), (-2.0 * w.ln()).sqrt()); let q = [r1 * (6.2832 * v).cos(), r1 * (6.2832 * v).sin(), r2 * (6.2832 * z).cos()]; for j in 0..3 { self.vel[i * 3 + j] = q[j] as f32; } } let mut e = 0.0; for v in &self.vel[..9000] { e += (*v as f64).powi(2); } self.x[1] = e; self.x[2] = e; self.trace = p[0]; }
            19 => { for i in 0..101 { self.field[i] = 25.0; } self.field[0] = p[2] as f32; self.field[100] = p[3] as f32; self.trace = 25.0; }
            20 => { x[2] = p[0] * 1e6; }
            21 => { x[3] = p[1] * 1e3; }
            24 => { self.lens(); }
            25 => { let (d, n) = (p[0], p[1]); let mut hit = [0.0; 2]; for (i, a) in [0.004f64, 0.006].iter().enumerate() { let xs = d * a.tan(); let out = (n * a.sin()).asin(); hit[i] = xs / out.tan(); } x[0] = (hit[0] + hit[1]) / 2.0; }
            26 => { let (l, d, big) = (p[0] * 1e-9, p[1] * 1e-3, p[2]); let light = |y: f64| { let a = (big * big + (y - d / 2.0).powi(2)).sqrt(); let b = (big * big + (y + d / 2.0).powi(2)).sqrt(); let ph = std::f64::consts::TAU * (b - a) / l; (1.0 + ph.cos()) / 2.0 }; let mut y = 1e-6; let step = 1e-6; let mut fell = false; loop { let (a, b, c) = (light(y - step), light(y), light(y + step)); if b < 0.02 { fell = true; } if fell && b >= a && b > c { break; } y += step; if y > 0.2 { break; } } x[0] = y * 1e3; for i in 0..1024 { self.field[i] = light((i as f64 / 1023.0 - 0.5) * 0.04) as f32; } }
            27 => { let top = 1239.84 / p[0] - p[1]; for i in 0..60 { let k = self.rand(); let f = if i < 6 { 1.0 } else { k.powf(0.6) }; self.x[0] = top; let (a, b) = (self.rand(), self.rand()); self.field[i * 4] = -(self.t as f32) - i as f32 * 0.035; self.field[i * 4 + 1] = a as f32; self.field[i * 4 + 2] = b as f32; self.field[i * 4 + 3] = ((top * f).max(0.0)) as f32; } }
            _ => {}
        }
    }
    /// Rays from the tip of the object through both faces of a real glass lens (n = 1.5), out to the screen.
    fn lens(&mut self) {
        let (u, f, v) = (self.p[0] / 100.0, self.p[1] / 100.0, (self.p[7] / 100.0).max(0.01)); let n = 1.5; let r = 2.0 * (n - 1.0) * f; let half = 0.012f64.min(f * 0.12); let sag = r - (r * r - half * half).sqrt(); let obj = 0.01; let mut lo = 1e9f64; let mut hi = -1e9f64; let mut k = 0;
        let refract = |d: (f64, f64), m: (f64, f64), e: f64| { let c = -(d.0 * m.0 + d.1 * m.1); let s2 = e * e * (1.0 - c * c); let q = e * c - (1.0 - s2).sqrt(); let o = (e * d.0 + q * m.0, e * d.1 + q * m.1); let l = (o.0 * o.0 + o.1 * o.1).sqrt(); (o.0 / l, o.1 / l) };
        let bend = |mut a: (f64, f64), mut d: (f64, f64)| { let mut mid = a; for face in 0..2 { let cx = if face == 0 { r - sag } else { -(r - sag) }; let (ox, oy) = (a.0 - cx, a.1); let b = ox * d.0 + oy * d.1; let c = ox * ox + oy * oy - r * r; let q = (b * b - c).max(0.0).sqrt(); let t = if face == 0 { -b - q } else { -b + q }; a = (a.0 + d.0 * t, a.1 + d.1 * t); let s = if face == 0 { 1.0 } else { -1.0 }; let m = ((a.0 - cx) / r * s, a.1 / r * s); d = refract(d, m, if face == 0 { 1.0 / n } else { n }); if face == 0 { mid = a; } } (mid, a, d) };
        for i in 0..9 { let y = (i as f64 / 4.0 - 1.0) * half * 0.8; let l = ((u - sag) * (u - sag) + (y + obj).powi(2)).sqrt(); let (m, a, d) = bend((-u, -obj), ((u - sag) / l, (y + obj) / l)); let e = a.1 + d.1 / d.0 * (v - a.0); lo = lo.min(e); hi = hi.max(e); for q in [(-u, -obj), m, a, (v, e)] { self.field[k] = q.0 as f32; self.field[k + 1] = q.1 as f32; k += 2; } }
        self.x[0] = hi - lo; self.x[1] = (hi + lo) / 2.0; self.x[2] = half; self.x[3] = sag; self.x[4] = r;
    }
    fn step(&mut self, h: f64) {
        if self.done { return; } self.t += h; let p = self.p; let t = self.t; let x = &mut self.x;
        match self.kind {
            0 => { let y0 = x[1]; x[0] += x[2] * h; x[1] += x[3] * h - G * h * h / 2.0; x[3] -= G * h; self.trace = x[1].max(0.0); if x[1] <= 0.0 && x[3] < 0.0 { let f = y0 / (y0 - x[1]); let d = x[0] - x[2] * h * (1.0 - f); x[0] = d; x[1] = 0.0; self.finish(d); } }
            1 => { let a = rad(p[3]); x[1] += p[2] * a.cos() * h; x[0] += (p[1] - p[2] * a.sin()) * h; self.trace = x[0]; if x[1] >= p[0] { x[1] = p[0]; let d = x[0]; self.finish(d); } }
            2 => { x[0] += p[0] * h; if t > p[2] { x[1] += x[2] * h + p[1] * h * h / 2.0; x[2] += p[1] * h; } self.trace = x[0] - x[1]; if t > p[2] && x[1] >= x[0] { let d = x[0]; self.trace = 0.0; self.finish(d); } }
            3 => { let y0 = x[0]; x[0] += x[1] * h - G * h * h / 2.0; x[1] -= G * h; self.trace = x[0].max(0.0); if x[0] <= 0.0 { let f = y0 / (y0 - x[0]); x[0] = 0.0; self.finish(t - h * (1.0 - f)); } }
            4 => { let a = rad(p[0]); let pull = G * a.sin(); let grip = p[1] * G * a.cos(); if x[1] <= 0.0 && pull <= grip { if t > 1.6 { self.finish(0.0); } return; } let ac = pull - grip; x[1] += ac * h; x[0] += x[1] * h; self.trace = x[1]; if x[0] >= p[2] { let v = (x[1] * x[1] - 2.0 * ac * (x[0] - p[2])).sqrt(); x[0] = p[2]; self.finish(v); } }
            5 => { // two ropes, stiff but able to stretch, turn a real pulley
                let (m1, m2, m) = (p[0], p[1], p[2].max(0.05)); let k = 6e4; let c = 260.0; let t1 = (k * (x[0] - x[4]) + c * (x[1] - x[5])).max(0.0); let t2 = (k * (x[4] - x[2]) + c * (x[5] - x[3])).max(0.0); x[1] += (G - t1 / m1) * h; x[3] += (t2 / m2 - G) * h; x[5] += (t1 - t2) / (m / 2.0) * h; x[0] += x[1] * h; x[2] += x[3] * h; x[4] += x[5] * h; self.trace = x[4 + 1].abs(); if x[4].abs() >= p[3] { let v = x[5].abs(); self.finish(v); } }
            6 => { let a = rad(p[1]); let v = x[1]; let r = p[0] + x[2] * a.cos(); let want = v * v / r * a.cos() - G * a.sin(); let n = G * a.cos() + v * v / r * a.sin(); let lim = p[2] * n; let f = if x[3].abs() < 1e-9 && want.abs() <= lim { want } else { lim * if x[3].abs() < 1e-9 { want.signum() } else { x[3].signum() } }; x[3] += (want - f) * h; x[2] += x[3] * h; x[0] += v / r * h; self.trace = f.abs() / n; if x[2].abs() > 3.5 { self.verdict = 1.0; self.finish(v); } else if x[0] > 6.2832 { self.verdict = 0.0; self.finish(v); } }
            7 => { let (m, mm, mu, f) = (p[0], p[1], p[2], p[7]); let grip = mu * m * G; let need = m * f / (m + mm); let fr = if x[4] < 1.0 && need <= grip { need } else { x[4] = 1.0; grip }; x[1] += fr / m * h; x[3] += (f - fr) / mm * h; if x[1] > x[3] { x[1] = x[3]; } x[0] += x[1] * h; x[2] += x[3] * h; self.trace = x[3]; if x[2] - x[0] > 0.55 { self.verdict = 1.0; self.finish(f); } else if x[2] > 9.0 || t > 6.0 { self.finish(f); } }
            8 => { // down a 45° ramp, once round the loop
                let (r, k) = (p[0], 1.0 + p[1]); let sl = std::f64::consts::FRAC_1_SQRT_2; if x[0] < 0.0 { x[2] += G * sl / k * h; x[1] -= x[2] * sl * h; self.trace = x[1].max(0.0); if x[1] <= 0.0 { x[0] = 0.0; x[1] = 0.0; } } else if x[0] == 0.0 { x[2] -= G * x[1].sin() / k * h; x[1] += x[2] / r * h; self.trace = r * (1.0 - x[1].cos()); let n = x[2] * x[2] / r + G * x[1].cos(); if x[1] < 0.0 && x[2] < 0.0 { self.verdict = -1.0; self.finish(p[7]); return; } if n < 0.0 { x[0] = 1.0; x[3] = r * x[1].sin(); x[4] = r * (1.0 - x[1].cos()); x[5] = x[2] * x[1].cos(); x[6] = x[2] * x[1].sin(); } if x[1] >= 6.2832 { x[0] = 2.0; } } else if x[0] == 1.0 { x[3] += x[5] * h; x[4] += x[6] * h; x[6] -= G * h; self.trace = x[4].max(0.0); if x[4] <= 0.0 || (x[3] * x[3] + (x[4] - r).powi(2) > r * r * 1.0004 && t > 0.1 && x[6] < 0.0) { self.verdict = -1.0; self.finish(p[7]); } } else { x[7] += x[2] * h; if x[7] > r * 2.5 { self.finish(p[7]); } } }
            9 => { let (m1, m2, e) = (p[0], p[1], p[4]); let gap = x[1] - x[0] - 0.8; if gap < 0.0 { let k = 4e5; let f = -gap * k * if x[2] > x[3] { 1.0 } else { e * e }; x[2] -= f / m1 * h; x[3] += f / m2 * h; x[4] = 1.0; } x[0] += x[2] * h; x[1] += x[3] * h; self.trace = x[3]; if x[4] > 0.0 && gap >= 0.0 { x[5] += h; if x[5] > 1.4 { let v = x[3]; self.finish(v); return; } } if t > 12.0 { let v = x[3]; self.finish(v); } }
            10 => { let (m, mm, l) = (p[0] / 1000.0, p[2], p[3]); if x[4] < 0.0 && x[5] == 0.0 { x[4] += x[2] * h; if x[4] >= -0.12 { x[5] = 1.0; } } else if x[5] == 1.0 { let f = 4e4 * m * (x[2] - x[1] * l) * 2.0; x[2] -= f / m * h; x[1] += f / (mm * l) * h; x[4] += (x[2] - x[1] * l) * h; if x[2] - x[1] * l < 1e-3 { let v = (m * x[2] + mm * x[1] * l) / (m + mm); x[1] = v / l; x[5] = 2.0; } } else { x[1] -= G / l * x[0].sin() * h; let o = x[0]; x[0] += x[1] * h; self.trace = x[0].to_degrees(); if x[1] <= 0.0 { let a = o.max(x[0]).to_degrees(); self.finish(a); } } }
            11 => { let a = rad(p[0]); let k = [0.4, 0.5, 1.0][(p[2] as usize).min(2)]; let slip = x[1] - x[2]; let f = (slip * 900.0).max(-G * 2.0).min(G * 2.0); x[1] += (G * a.sin() - f) * h; x[2] += f / k * h; x[0] += x[1] * h; x[3] += x[2] * h; self.trace = x[1]; if x[0] >= p[1] { let q = t - (x[0] - p[1]) / x[1]; self.finish(q); } }
            12 => { let l = p[0]; let o = x[0]; let a = -G / l * x[0].sin(); let m = x[0] + x[1] * h + a * h * h / 2.0; x[1] += (a - G / l * m.sin()) * h / 2.0; x[0] = m; self.trace = x[0].to_degrees(); if o > 0.0 && x[0] <= 0.0 { let at = t - h * (-x[0]) / (o - x[0]); if x[2] > 0.0 { let q = at - x[2]; if x[3] == 0.0 { x[3] = q; } } else { x[2] = at; } } if x[3] > 0.0 { let q = x[3]; if t > q * 1.5 { self.finish(q); } } }
            13 => { let (m, k) = (p[0], p[1]); let f = if x[0] < 0.0 { -k * x[0] } else { 0.0 }; x[1] += (f / m - G) * h; x[0] += x[1] * h; self.trace = x[0]; if x[1] > 0.0 && x[0] < 0.0 { let d = -x[0] * 100.0; self.finish(d); } }
            14 => { // the wave equation on 160 pieces of string, shaken gently at one end
                const N: usize = 160; let (ten, mu, l) = (p[0], p[1] / 1000.0, p[2]); let c2 = ten / mu; let dx = l / N as f64; let c = c2.sqrt(); let steps = ((h * c / dx / 0.9).ceil() as usize).max(1); let dt = h / steps as f64; let q = (c2 * dt * dt / dx / dx) as f32; let base = c / l / 2.0; let loss = (1.0 - base * 0.055 * dt) as f32; let mut tt = t - h; for _ in 0..steps { tt += dt; let d = ((std::f64::consts::TAU * p[7] * tt).sin() * (tt * base / 3.0).min(1.0)) as f32; self.field[0] = d; self.field[N] = 0.0; for i in 1..N { self.vel[i] = self.vel[i] * loss + q * (self.field[i - 1] - 2.0 * self.field[i] + self.field[i + 1]); } for i in 1..N { self.field[i] += self.vel[i]; } } let mut m = 0.0f32; for i in 1..N { m = m.max(self.field[i].abs()); } x[1] = x[1].max(m as f64); x[2] += h; if x[2] > 0.6 / base { x[0] = x[1]; x[1] = 0.0; x[2] = 0.0; } self.trace = x[0].max(m as f64); if t * base > 34.0 { let v = x[0]; self.verdict = if v < 8.0 { 1.0 } else { 0.0 }; x[5] = v; self.finish(p[7]); } }
            15 => { // crests leave the source, travel at 343 m/s, and are counted at the listener
                let (f, vs, vo) = (p[0], p[1], p[2]); let c = 343.0; x[0] += vs * h; x[1] -= vo * h; x[2] += h * f; if x[2] >= 1.0 { x[2] -= 1.0; let lag = x[2] / f; let at = t - lag; let from = x[0] - vs * lag; let gap = (x[1] + vo * lag) - from; let hit = at + gap / (c + vo); if x[4] < 0.0 { x[4] = hit; } x[5] = hit; x[3] += 1.0; } if x[3] > 1.5 { self.trace = (x[3] - 1.0) / (x[5] - x[4]); } else { self.trace = f; } if t > 1.6 { let q = self.trace; self.finish(q); } }
            16 => { // a parcel of water pushed through the hole by the pressure behind it, then falling
                let head = p[0] - p[1]; if x[4] < 0.05 { x[2] += G * head / 0.05 * h; x[4] += x[2] * h; if x[4] >= 0.05 { x[1] = p[1]; x[5] = x[2]; } x[6] = t; } else { x[0] += x[2] * h; x[1] += x[3] * h - G * h * h / 2.0; x[3] -= G * h; } self.trace = x[0]; if x[4] >= 0.05 && x[1] <= 0.0 { let d = x[0]; x[1] = 0.0; self.finish(d); } }
            17 => { let (rb, rf, a) = (p[0], p[1], p[2] / 100.0); let sub = (a / 2.0 - x[0]).max(0.0).min(a); let m = rb * a; let push = rf * G * sub - m * G; let drag = if sub > 0.0 { rf * a * 1.5 * x[1] + rf * 0.6 * x[1] * x[1].abs() } else { 0.0 }; x[1] += (push - drag) / (m + 0.5 * rf * sub) * h; x[0] += x[1] * h; self.trace = sub * 100.0; if x[1].abs() < 2e-5 && push.abs() / m < 2e-3 && t > 1.0 || t > 25.0 { self.finish(sub * 100.0); } }
            18 => { self.gas(h); }
            19 => { // heat flowing along two joined rods, 50 pieces each
                let (k1, k2) = (p[0], p[1]); for _ in 0..40 { for i in 1..100 { let l = if i <= 50 { k1 } else { k2 }; let r = if i < 50 { k1 } else { k2 }; self.vel[i] = (l * (self.field[i - 1] - self.field[i]) as f64 + r * (self.field[i + 1] - self.field[i]) as f64) as f32; } let w = 0.45 / k1.max(k2); for i in 1..100 { self.field[i] += self.vel[i] * w as f32; } } self.trace = self.field[50] as f64; x[0] = x[0] * 0.99 + self.vel[50].abs() as f64 * 0.01; if t > 9.0 { let q = self.field[50] as f64; self.finish(q); } }
            20 => { let (vp, l, d, far) = (p[1], p[2] / 100.0, 0.02, 0.2); let qm = 1.602e-19 / 9.109e-31; let a = if x[0] < l { qm * vp / d } else { 0.0 }; let hh = h * 1e-9; x[0] += x[2] * hh; x[1] += x[3] * hh + a * hh * hh / 2.0; x[3] += a * hh; self.trace = x[1] * 100.0; if x[0] < l && x[1].abs() > d / 2.0 { x[5] = 1.0; let y = x[1] * 100.0; self.finish(y); } else if x[0] >= l + far { let y = x[1] * 100.0; self.finish(y); } }
            21 => { let w = 1.602e-19 * p[2] / (p[0] * 1.6605e-27); let hh = h * 1e-6; let k = (w * hh / 2.0).tan(); let s2 = 2.0 * k / (1.0 + k * k); let (vx, vy) = (x[2], x[3]); let ax = vx + vy * k; let ay = vy - vx * k; x[2] = vx + ay * s2; x[3] = vy - ax * s2; x[0] += x[2] * hh; x[1] += x[3] * hh; self.trace = x[1] * 100.0; if x[1] <= 0.0 && x[0] > 1e-6 { let d = x[0] * 100.0; x[1] = 0.0; self.finish(d); } }
            22 => { let (r, c, e) = (p[0] * 1e3, p[1] * 1e-6, 12.0); let v0 = x[0]; x[1] = (e - x[0]) / r; let k1 = x[1] / c; let k2 = (e - (x[0] + k1 * h / 2.0)) / r / c; x[0] += k2 * h; self.trace = x[0]; let goal = e * p[2] / 100.0; if x[2] == 0.0 && x[0] >= goal { x[2] = t - h * (x[0] - goal) / (x[0] - v0); } if x[2] > 0.0 && t > x[2] * 1.15 { let q = x[2]; self.finish(q); } }
            23 => { let (b, l, r, m) = (p[0], p[1], p[2], p[3] / 1000.0); let i = b * l * x[1] / r; let a = G - b * i * l / m; x[1] += a * h; x[0] += x[1] * h; x[2] = i; self.trace = x[1]; if a < 0.002 { let v = x[1]; self.finish(v); } }
            24 => { self.trace = t.min(1.0); if t >= 1.6 { let (a, w) = (x[0], x[2]); self.verdict = if a < w * 0.05 { 0.0 } else { 1.0 }; self.finish(p[7]); } }
            25 | 26 => { self.trace = t.min(1.0); if t >= 1.6 { let q = x[0]; self.finish(q); } }
            27 => { // electrons cross a 5 cm gap against the voltage you set. 1 eV is 5.93e5 m/s
                let mut reach = 0; for i in 0..60 { let q = i * 4; self.field[q] += h as f32; if self.field[q] < 0.0 { continue; } let e = self.field[q + 3] as f64; let v0 = e.sqrt() * 0.9; let a = p[7] * 0.405; let tt = self.field[q] as f64; let d = v0 * tt - a * tt * tt / 2.0; if d >= 1.0 { reach += 1; } } x[1] = x[1].max(reach as f64); self.trace = x[1]; let reach = x[1]; if t > 7.0 { let top = x[0]; self.verdict = if reach > 0.0 { -1.0 } else if p[7] > top * 1.02 { 1.0 } else { 0.0 }; self.finish(p[7]); } }
            _ => {}
        }
    }
    /// 3,000 atoms in a box with a moving piston. They bounce off the walls and scatter off each other.
    fn gas(&mut self, h: f64) {
        let n = 3000; let end = self.p[1]; let hold = self.p[2] < 0.5; let l0 = self.x[0]; let going = l0 > end; let vp = if going { 0.05 } else { 0.0 }; let sub = 4; let dt = h / sub as f64;
        for _ in 0..sub { self.x[0] = (self.x[0] - vp * dt).max(end); let l = self.x[0]; let mut e = 0.0; for i in 0..n { for j in 0..3 { let q = i * 3 + j; let top = if j == 0 { l as f32 } else { 1.0 }; self.field[q] += self.vel[q] * dt as f32; if self.field[q] < 0.0 { self.field[q] = -self.field[q]; self.vel[q] = self.vel[q].abs(); } if self.field[q] > top { self.field[q] = 2.0 * top - self.field[q]; self.vel[q] = -self.vel[q].abs() - if j == 0 { 2.0 * vp as f32 } else { 0.0 }; } } }
            // Pairs meet and leave in a random direction, keeping momentum and energy
            for _ in 0..(n as f64 * dt * 14.0 / l) as usize { let (a, b) = ((self.rand() * n as f64) as usize % n, (self.rand() * n as f64) as usize % n); if a == b { continue; } let (z, f) = (self.rand() * 2.0 - 1.0, self.rand() * 6.2832); let r = (1.0 - z * z).sqrt(); let d = [r * f.cos(), r * f.sin(), z]; let mut g = 0.0; for j in 0..3 { g += (self.vel[a * 3 + j] - self.vel[b * 3 + j]).powi(2) as f64; } let g = g.sqrt() / 2.0; for j in 0..3 { let c = (self.vel[a * 3 + j] + self.vel[b * 3 + j]) as f64 / 2.0; self.vel[a * 3 + j] = (c + g * d[j]) as f32; self.vel[b * 3 + j] = (c - g * d[j]) as f32; } }
            for v in &self.vel[..n * 3] { e += (*v as f64).powi(2); } if hold { let k = (self.x[1] / e).sqrt() as f32; for v in &mut self.vel[..n * 3] { *v *= k; } e = self.x[1]; } self.x[2] = e; }
        self.trace = self.p[0] * self.x[2] / self.x[1] / self.x[0]; if !going { self.x[3] += h; if self.x[3] > 1.0 { let q = self.trace; self.finish(q); } }
    }
}
#[no_mangle] pub extern "C" fn reserve(bytes: usize) { let _ = s(); let v: Vec<u8> = Vec::with_capacity(bytes); core::hint::black_box(v.as_ptr()); }
#[no_mangle] pub extern "C" fn params() -> *mut f64 { s().p.as_mut_ptr() }
#[no_mangle] pub extern "C" fn open(kind: u32) { let q = s(); q.kind = kind; q.open(); }
#[no_mangle] pub extern "C" fn step(count: u32, h: f64) { let q = s(); for _ in 0..count { if q.done { break; } q.step(h); } }
/// Time, finished, measured answer, verdict, traced quantity, then the state of the problem.
#[no_mangle] pub extern "C" fn state() -> *const f64 { let q = s(); q.out[0] = q.t; q.out[1] = q.done as u32 as f64; q.out[2] = q.got; q.out[3] = q.verdict; q.out[4] = q.trace; q.out[5..29].copy_from_slice(&q.x); q.out.as_ptr() }
#[no_mangle] pub extern "C" fn field() -> *const f32 { s().field.as_ptr() }
#[no_mangle] pub extern "C" fn speeds() -> *const f32 { s().vel.as_ptr() }
