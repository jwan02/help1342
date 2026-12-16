/* 캠퍼스 도파민 충전소 설문 공통 설정
   ENDPOINT: 구글 시트 Apps Script 웹 앱 주소(https://script.google.com/macros/s/.../exec)를 넣으면 응답이 시트로 저장됩니다. */
window.CSD = (function () {
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbwqaCIkA5_PajehpXdi6LPCe-yUVZAaW_jLq-EiTnZUtxGrag83WgzKflmojrxt3VLm/exec';
  const QKEY = 'csd-survey-queue-v2';
  const PROGRAMS = {
    mar: { label: '3월 새학기 부스', name: '3월 개강 프로그램 「타임어택 마약류 OX 퀴즈」', festival: false, sem: 1 },
    may: { label: '5월 축제 부스', name: '5월 축제 부스 「캠퍼스 수사대: 사라진 기억의 암호」', festival: true, notebook: 'csd-may-2027' },
    sep: { label: '9월 새학기 부스', name: '9월 개강 프로그램 「타임어택 마약류 OX 퀴즈」', festival: false, sem: 2 },
    oct: { label: '10월 축제 부스', name: '10월 축제 부스 「사라진 A」', festival: true, notebook: 'csd-oct-2027' }
  };
  const qs = new URLSearchParams(location.search);
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  function deviceCode(prog) {
    const p = PROGRAMS[prog];
    if (p && p.notebook) {
      try { const s = JSON.parse(ls.get(p.notebook) || 'null'); if (s && s.id) return s.id; } catch (e) {}
    }
    const k = 'csd-code-' + prog;
    let c = ls.get(k);
    if (!c) { c = (p && !p.festival ? 'N' : 'X') + '-' + String(Math.floor(1000 + Math.random() * 9000)); ls.set(k, c); }
    return c;
  }
  function stamp() {
    const d = new Date(), z = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`;
  }
  function queue() { try { return JSON.parse(ls.get(QKEY) || '[]'); } catch (e) { return []; } }
  async function post(item) {
    await fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(item) });
  }
  async function flush() {
    if (!ENDPOINT) return;
    const q = queue(); if (!q.length) return;
    const left = [];
    for (const it of q) { try { await post(it); } catch (e) { left.push(it); } }
    ls.set(QKEY, JSON.stringify(left));
  }
  async function send(sheet, headers, values) {
    const item = { sheet, headers: ['기기 제출 시각'].concat(headers), values: [stamp()].concat(values) };
    if (!ENDPOINT) { const q = queue(); q.push(item); ls.set(QKEY, JSON.stringify(q)); return 'queued'; }
    try { await post(item); return 'sent'; }
    catch (e) { const q = queue(); q.push(item); ls.set(QKEY, JSON.stringify(q)); return 'queued'; }
  }
  try { Object.keys(localStorage).forEach(k => { if (k === 'csd-survey-queue' || /^csd-done-(prepost|ox|sat)-/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
  flush();
  return { ENDPOINT, PROGRAMS, qs, ls, deviceCode, send };
})();
