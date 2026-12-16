// MQTT: koneksi broker, validasi telemetri ESP32, dan status koneksi.
let client = null, timer = null, generation = 0, loading = null;
function connection(text, kind = '') {
    const e = $('connection');
    e.className = 'chip' + (kind ? ' ' + kind : '');
    e.textContent = text;
}
function accept(o) {
    if (!o || o.schema !== 'aquasense-fuzzy-v1' || o.model !== 'mamdani-v1' || o.unit !== 'NTU' || typeof o.ph !== 'number' || typeof o.turbidity !== 'number')
        throw Error('Paket bukan telemetri Fuzzy v1.');
    const r = fuzzy(o.ph, o.turbidity);
    if (o.label !== r.label || o.status !== names[r.label] || typeof o.risk !== 'number' || !Number.isFinite(o.risk) || Math.abs(o.risk - r.score) > 0.001 || !Array.isArray(o.activation) || o.activation.length !== 3 || o.activation.some((a, i) => typeof a !== 'number' || !Number.isFinite(a) || Math.abs(a - r.strength[i]) > 0.00001))
        throw Error('Inferensi ESP32 berbeda dengan dashboard. Periksa versi firmware.');
    show(o.ph, o.turbidity, r, o.seq);
}
function stop() {
    generation++;
    clearTimeout(timer);
    if (client) {
        const old = client;
        client = null;
        old.end(true);
    }
    $('connect').disabled = false;
    connection('Belum terhubung');
}
function loadMQTT() {
    if (window.mqtt)
        return Promise.resolve(window.mqtt);
    if (loading)
        return loading;
    loading = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/mqtt@5.10.4/dist/mqtt.min.js';
        s.onload = () => window.mqtt ? resolve(window.mqtt) : reject(Error('Library MQTT tidak tersedia'));
        s.onerror = () => reject(Error('Library MQTT gagal dimuat. Periksa internet.'));
        document.head.append(s);
    }).catch(e => {
        loading = null;
        throw e;
    });
    return loading;
}
async function connect() {
    if (mode !== 'live')
        return;
    stop();
    const token = generation;
    $('error').textContent = '';
    clearReading('Menunggu data MQTT');
    $('connect').disabled = true;
    connection('Menghubungkan…', 'warn');
    try {
        const broker = new URL($('broker').value);
        if (broker.protocol !== 'wss:')
            throw Error('Gunakan URL wss://');
        const topic = $('topic').value.trim();
        if (!topic || /[+#]/.test(topic))
            throw Error('Topic harus spesifik.');
        const lib = await loadMQTT();
        if (token !== generation || mode !== 'live')
            return;
        const current = lib.connect(broker.href, { connectTimeout: 10000, reconnectPeriod: 3000, clean: true });
        client = current;
        const valid = () => client === current && mode === 'live';
        current.on('connect', () => {
            if (!valid())
                return;
            current.subscribe(topic, { qos: 0 }, e => {
                if (!valid())
                    return;
                connection(e ? 'Subscribe gagal' : 'Terhubung; menunggu paket', e ? 'bad' : 'ok');
                if (e)
                    $('error').textContent = e.message;
            });
        });
        current.on('message', (t, b) => {
            if (!valid() || t !== topic)
                return;
            try {
                accept(JSON.parse(b.toString()));
                $('error').textContent = '';
                connection('Terhubung; data diterima', 'ok');
                clearTimeout(timer);
                timer = setTimeout(() => {
                    if (valid()) {
                        clearReading('Data tidak diperbarui');
                        connection('Terhubung; data kedaluwarsa', 'warn');
                    }
                }, 8000);
            }
            catch (e) {
                $('error').textContent = e.message;
            }
        });
        current.on('error', e => {
            if (valid()) {
                $('error').textContent = e.message;
                connection('Koneksi bermasalah', 'warn');
            }
        });
        current.on('close', () => {
            if (valid()) {
                clearTimeout(timer);
                clearReading('Koneksi terputus');
                connection('Koneksi terputus; mencoba lagi', 'warn');
            }
        });
        current.on('reconnect', () => {
            if (valid())
                connection('Menghubungkan ulang…', 'warn');
        });
    }
    catch (e) {
        if (token === generation) {
            $('error').textContent = e.message;
            connection('Gagal terhubung', 'bad');
        }
    }
    finally {
        if (token === generation)
            $('connect').disabled = false;
    }
}
