// Fuzzy Mamdani: fuzzifikasi, inferensi MIN-MAX, agregasi, dan centroid.
function fuzzy(ph, ntu) {
    if (!Number.isFinite(ph) || !Number.isFinite(ntu) || ph < 0 || ph > 14 || ntu < 0 || ntu > 600)
        throw Error('Input di luar domain simulasi');
    const clamp = x => Math.max(0, Math.min(1, x)), ramp = (x, a, b) => clamp((x - a) / (b - a)), tri = (x, a, b, c) => Math.min(ramp(x, a, b), 1 - ramp(x, b, c));
    const p = [1 - ramp(ph, 5.5, 6), tri(ph, 5.5, 6, 6.5), Math.min(ramp(ph, 6, 6.5), 1 - ramp(ph, 8.5, 9)), tri(ph, 8.5, 9, 9.5), ramp(ph, 9, 9.5)];
    const t = [1 - ramp(ntu, 15, 35), Math.min(ramp(ntu, 15, 35), 1 - ramp(ntu, 130, 170)), ramp(ntu, 130, 170)], severity = [2, 1, 0, 1, 2], strength = [0, 0, 0];
    p.forEach((a, i) => t.forEach((b, j) => {
        const c = Math.max(severity[i], j);
        strength[c] = Math.max(strength[c], Math.min(a, b));
    }));
    let sum = 0, moment = 0;
    const curve = [];
    for (let z = 0; z <= 100; z++) {
        const u = Math.max(Math.min(strength[0], tri(z, 0, 15, 30)), Math.min(strength[1], tri(z, 30, 50, 70)), Math.min(strength[2], tri(z, 70, 85, 100)));
        curve.push(u);
        sum += u;
        moment += z * u;
    }
    const score = moment / sum;
    return { ph: p, ntu: t, strength, score, label: score < 33 ? 0 : score < 67 ? 1 : 2, curve };
}
