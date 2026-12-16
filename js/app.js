// Dashboard: mode simulasi/live, grafik, indikator, riwayat, dan interaksi UI.
const $ = id => document.getElementById(id), names = ['Baik', 'Waspada', 'Buruk'], colors = ['#16803d', '#a16207', '#c53030'], pnames = ['Sangat asam', 'Asam ringan', 'Normal', 'Basa ringan', 'Sangat basa'];
let mode = 'demo';
const history = { demo: [], live: [] };
const tag = i => `<span class="tag s${i}">${names[i]}</span>`;
$('rules').innerHTML = pnames.map((n, i) => `<tr><td>${n}</td>${[0, 1, 2].map(j => `<td>${tag(Math.max([2, 1, 0, 1, 2][i], j))}</td>`).join('')}</tr>`).join('');
function bar(n, v, c) {
    return `<div class="bar-row"><span>${n}</span><strong>${v.toFixed(3)}</strong></div><div class="bar"><i style="width:${100 * v}%;background:${c}"></i></div>`;
}
function chart(id, key, max, color) {
    const data = history[mode].slice(-30), x = i => 42 + i * 262 / Math.max(1, data.length - 1), y = v => 118 - v / max * 94;
    let s = '';
    for (let i = 0; i <= 4; i++) {
        const v = max * i / 4, yy = y(v);
        s += `<path d="M42 ${yy}H304" stroke="#e0eae9"/><text x="35" y="${yy + 4}" text-anchor="end" font-size="10" fill="#587079">${Number(v.toFixed(1))}</text>`;
    }
    if (data.length) {
        const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)} ${y(d[key])}`).join(' ');
        s += `<path d="${path}" stroke="${color}" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x(data.length - 1)}" cy="${y(data.at(-1)[key])}" r="3.6" fill="${color}"/>`;
        s += `<text x="42" y="138" font-size="10" fill="#587079">${new Date(data[0].time).toLocaleTimeString('id-ID')}</text><text x="304" y="138" text-anchor="end" font-size="10" fill="#587079">${new Date(data.at(-1).time).toLocaleTimeString('id-ID')}</text>`;
    }
    else
        s += '<text x="173" y="77" text-anchor="middle" font-size="12" fill="#587079">Menunggu data</text>';
    $(id).innerHTML = s;
}
function drawCurve(r) {
    const x = z => 40 + z * 4.55, y = v => 145 - v * 115;
    let s = '';
    for (const v of [0, .5, 1])
        s += `<path d="M40 ${y(v)}H495" stroke="#e0eae9"/><text x="31" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#587079">${v}</text>`;
    [[0, 15, 30], [30, 50, 70], [70, 85, 100]].forEach((a, i) => s += `<path d="M${x(a[0])} 145 L${x(a[1])} 30 L${x(a[2])} 145" stroke="${colors[i]}" stroke-dasharray="4 4" opacity=".65" fill="none"/>`);
    if (r) {
        const d = r.curve.map((v, i) => `L${x(i)} ${y(v)}`).join(' ');
        s += `<path d="M40 145 ${d} L495 145 Z" stroke="#087f84" stroke-width="2" fill="#087f8422"/><path d="M${x(r.score)} 15V145" stroke="${colors[r.label]}" stroke-width="2" stroke-dasharray="4 3"/>`;
    }
    ;
    for (const n of [0, 25, 50, 75, 100])
        s += `<text x="${x(n)}" y="163" text-anchor="middle" font-size="11" fill="#587079">${n}</text>`;
    $('curve').innerHTML = s;
}
function renderHistory() {
    const h = history[mode];
    $('count').textContent = h.length + ' data';
    $('rows').innerHTML = h.length ? h.slice().reverse().slice(0, 50).map(d => `<tr><td>${new Date(d.time).toLocaleTimeString('id-ID')}</td><td>${d.ph.toFixed(2)}</td><td>${d.ntu.toFixed(2)}</td><td>${d.score.toFixed(2)}</td><td>${tag(d.label)}</td></tr>`).join('') : '<tr><td colspan="5" class="empty">Belum ada riwayat.</td></tr>';
    $('export').disabled = !h.length;
    $('reset').disabled = !h.length;
    chart('phchart', 'ph', 14, '#087f84');
    chart('ntuchart', 'ntu', 600, '#3971a6');
}
function clearReading(reason = 'Menunggu input') {
    for (const id of ['pval', 'tval', 'score', 'buzzer'])
        $(id).textContent = '—';
    $('pnote').textContent = 'Rentang simulasi 0–14';
    $('tnote').textContent = 'Rentang 0–600 NTU';
    $('status').textContent = '—';
    $('status').style.color = '';
    $('stamp').textContent = reason;
    $('risk').style.width = '0%';
    $('verified').textContent = mode === 'demo' ? 'Simulasi' : 'Belum ada paket';
    $('advice').innerHTML = '<li>Menunggu data sensor.</li>';
    $('activations').innerHTML = names.map((n, i) => bar(n, 0, colors[i])).join('');
    $('members').textContent = 'Menunggu input.';
    document.querySelectorAll('#leds i').forEach(e => e.classList.remove('on'));
    drawCurve(null);
}
function show(ph, ntu, r, seq) {
    $('pval').textContent = ph.toFixed(2);
    $('tval').innerHTML = ntu.toFixed(2) + ' <span class="unit">NTU</span>';
    $('pnote').textContent = ph < 6.5 ? 'Di bawah rentang normal' : ph > 8.5 ? 'Di atas rentang normal' : 'Dalam rentang normal simulasi';
    $('tnote').textContent = 'Kekeruhan simulasi';
    $('status').textContent = names[r.label];
    $('status').style.color = colors[r.label];
    $('stamp').textContent = (mode === 'demo' ? 'Simulasi · ' : 'Live · ') + new Date().toLocaleTimeString('id-ID');
    $('score').innerHTML = r.score.toFixed(2) + ' <span class="unit">/ 100</span>';
    $('risk').style.width = r.score + '%';
    $('risk').style.background = colors[r.label];
    $('buzzer').textContent = r.label === 2 ? 'ON' : 'OFF';
    $('buzzer').style.color = r.label === 2 ? colors[2] : '';
    document.querySelectorAll('#leds i').forEach((e, i) => e.classList.toggle('on', i === r.label));
    $('verified').textContent = mode === 'demo' ? 'Simulasi lokal' : 'Inferensi cocok';
    $('activations').innerHTML = names.map((n, i) => bar(n, r.strength[i], colors[i])).join('');
    $('members').innerHTML = '<h3>pH</h3>' + pnames.map((n, i) => bar(n, r.ph[i], '#087f84')).join('') + '<h3>Turbidity</h3>' + ['Rendah', 'Sedang', 'Tinggi'].map((n, i) => bar(n, r.ntu[i], '#3971a6')).join('');
    drawCurve(r);
    let a = [];
    if (ph < 6.5)
        a.push('pH rendah: periksa penyebab keasaman dan lakukan pengukuran ulang.');
    if (ph > 8.5)
        a.push('pH tinggi: periksa penyebab kenaikan pH.');
    if (ntu > 15)
        a.push('Periksa endapan, sumber kekeruhan, dan sistem filtrasi.');
    if (r.label === 2)
        a.push('Prioritaskan pemeriksaan kondisi air.');
    if (!a.length)
        a.push('Lanjutkan pemantauan berkala.');
    $('advice').replaceChildren(...a.map(t => {
        const li = document.createElement('li');
        li.textContent = t;
        return li;
    }));
    const h = history[mode];
    h.push({ time: new Date().toISOString(), ph, ntu, score: r.score, label: r.label, seq });
    if (h.length > 500)
        h.shift();
    renderHistory();
}
function demo() {
    if (mode !== 'demo')
        return;
    const ph = Number($('ph').value), ntu = Number($('ntu').value);
    $('phout').textContent = ph.toFixed(2);
    $('ntuout').textContent = ntu + ' NTU';
    show(ph, ntu, fuzzy(ph, ntu));
}
function choose(m) {
    if (mode === m && m === 'live')
        return;
    stop();
    mode = m;
    $('demo').setAttribute('aria-selected', String(m === 'demo'));
    $('live').setAttribute('aria-selected', String(m === 'live'));
    $('controls').hidden = m !== 'demo';
    $('livepanel').hidden = m !== 'live';
    $('error').textContent = '';
    clearReading();
    renderHistory();
    if (m === 'demo')
        demo();
}
$('demo').onclick = () => choose('demo');
$('live').onclick = () => choose('live');
$('ph').oninput = demo;
$('ntu').oninput = demo;
document.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => {
    $('ph').value = b.dataset.ph;
    $('ntu').value = b.dataset.ntu;
    demo();
});
$('connect').onclick = connect;
$('disconnect').onclick = () => {
    stop();
    clearReading('Koneksi dihentikan');
    $('error').textContent = '';
};
$('reset').onclick = () => {
    history[mode].length = 0;
    renderHistory();
};
$('export').onclick = () => {
    const csv = ['datetime,mode,ph,turbidity,risk,status', ...history[mode].map(d => [d.time, mode, d.ph, d.ntu, d.score.toFixed(6), names[d.label]].join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aquasense_' + mode + '_history.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};
choose('demo');
