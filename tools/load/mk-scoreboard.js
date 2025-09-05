#!/usr/bin/env node
import fs from 'fs';

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}

function pick(v, key, def = null) {
  return v && v.values && (v.values[key] ?? v.values[key.toLowerCase()]) ?? def;
}

function fmtMs(x) {
  return x != null ? `${Number(x).toFixed(1)}` : '—';
}
function fmtPct(x) {
  return x != null ? `${(Number(x) * 100).toFixed(3)}` : '—';
}
function fmtRate(x) {
  return x != null ? `${Number(x).toFixed(0)}` : '—';
}

function extract(summary) {
  const m = summary.metrics || {};
  const md = summary.metadata || {};
  const p95 = pick(m.http_req_duration, 'p(95)');
  const p99 = pick(m.http_req_duration, 'p(99)');
  const errRate = pick(m.http_req_failed, 'rate', 0);
  let rps = pick(m.http_reqs, 'rate', null);
  if (rps == null) {
    const count = pick(m.http_reqs, 'count', null);
    const durMs = md.testRunDurationMs || null;
    if (count != null && durMs) rps = count / (durMs / 1000);
  }
  return { p95, p99, errRate, rps };
}

function signFmt(n, decimals = 1) {
  if (n === '—') return n;
  const s = Number(n).toFixed(decimals);
  return Number(n) >= 0 ? `+${s}` : s;
}

function row(label, a, b, betterLower = true, unit = '') {
  if (a == null && b == null) return `| ${label} | — | — | — | — |`;
  const fa = unit === 'ms' ? fmtMs(a) : unit === 'pct' ? (a * 100).toFixed(3) : fmtRate(a);
  const fb = unit === 'ms' ? fmtMs(b) : unit === 'pct' ? (b * 100).toFixed(3) : fmtRate(b);
  const fAbs = (unit === 'ms') ? signFmt(b - a, 1) : (unit === 'pct') ? signFmt((b - a) * 100, 3) : signFmt(b - a, 0);
  const fPct = a ? signFmt(((b - a) / a) * 100, 1) : '—';
  return `| ${label} | ${fa} | ${fb} | ${fAbs} | ${fPct}% |`;
}

function passFail(value, target, comparator = (v, t) => v <= t) {
  if (value == null) return '⚠️';
  return comparator(value, target) ? '✅' : '❌';
}

function renderOne(tag, x) {
  const slo = { p95: 150, p99: 300, err: 0.001, rps: 5000 };
  return `\n### 📌 ${tag}\n- p95: **${fmtMs(x.p95)} ms** ${passFail(x.p95, slo.p95)}\n- p99: **${fmtMs(x.p99)} ms** ${passFail(x.p99, slo.p99)}\n- Error rate: **${fmtPct(x.errRate)}%** ${passFail(x.errRate, slo.err, (v,t)=>v<=t)}\n- Throughput: **${fmtRate(x.rps)} RPS** ${passFail(x.rps, slo.rps, (v,t)=>v>=t)}\n`;
}

function main() {
  const [aPath, bPath] = process.argv.slice(2);
  if (!aPath) {
    console.error('Uso: node mk-scoreboard.js baseline.json [improved.json]');
    process.exit(1);
  }
  const a = extract(readJson(aPath));
  const b = bPath ? extract(readJson(bPath)) : null;
  let out = `## 🔭 Scoreboard de Rendimiento & Confiabilidad\n`;
  out += `**SLOs**: p95≤150ms, p99≤300ms, err≤0.10%, throughput≥5,000 RPS\n\n`;
  out += renderOne('Baseline', a);
  if (b) out += renderOne('Optimizado', b);
  if (b) {
    out += `\n### 📈 Antes vs. Después\n| Métrica         | Antes | Después | Δ Absoluto | Δ % |\n|-----------------|------:|--------:|-----------:|----:|\n${row('p95 (ms)', a.p95, b.p95, true, 'ms')}\n${row('p99 (ms)', a.p99, b.p99, true, 'ms')}\n${row('Error rate (%)', a.errRate, b.errRate, true, 'pct')}\n${row('Throughput (RPS)', a.rps, b.rps, false, '')}\n`;
  }
  console.log(out.trim() + '\n');
}

main();