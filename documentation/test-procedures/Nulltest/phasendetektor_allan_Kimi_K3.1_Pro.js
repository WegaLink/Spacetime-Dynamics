// ===================== Konfiguration =====================
var FS = 120e6, F0 = 10e6, SPP = 12;           // Samplerate, Signalfrequenz, Samples/Periode
var PERIODS = 1000, NS = SPP * PERIODS;        // 12000 Samples pro Sample-Datenblock (nur für Events)
var CLUSTER = 1024;                            // 1024 Phasenwerte pro Cluster
var TAUS = [1, 2, 4, 8, 16, 32, 64, 128, 256]; // Allan: tau = m * tau0
var DELAY_NOM_PS = 5000;                       // erwartete Laufzeit Ch1 gegen Ch2 (Nullmessung ca. 5 ns)
var VRANGE = 2.0;                              // Eingangsbereich in V (anpassen)

var BASE_DIR = "C:/_FTLightTest/JN58nc_Tuerkenfeld/EKD@JN58nc_Tuerkenfeld.PhaseDetektor_Eclipse_Z7/";  // Ziel auf Speichermedium
var RING_DAYS = 365;                           // Tage, danach wird Altes geloescht
var FILE_MAX = 16 * 1024 * 1024;               // max. Dateigroesse in Zeichen/Bytes
var RAM_MAX = 1024 * 1024;                     // RAM-Block vor dem Schreiben
var FLUSH_S = 600;                             // spaetestens alle 10 min schreiben

var RAW_PERIODIC_S = 300, RAW_EVENT_MIN_S = 30;   // Sample-Datenblock
var CLU_PERIODIC_S = 300, CLU_EVENT_MIN_S = 30;   // Phasen-Cluster
var BLK_FLOOR_PS = 150, BLK_SIGMA = 6;            // Ereignis: Einzelblock
var CLU_FLOOR_PS = 10, CLU_SIGMA = 5;             // Ereignis: Cluster
var CLU_SPAN_MIN_PS = 300, CLU_SPAN_K = 12;       // Cluster Span Limit
var WARMUP = 512;                                 // Blocks ohne Ereigniserkennung

// ===================== Adapter fuer Datei-API =====================
function fsExists(p) { return new File(p).exists(); }
function fsAppend(p, t) { new File(p).append(t); }   // legt fehlende Verzeichnisse an
function fsDelete(p) { return new File(p).deleteFile(); }
function fsSize(p) { return new File(p).getSize(); }

// ===================== Hilfsfunktionen =====================
function pad(n, w) { var s = "" + n; while (s.length < w) s = "0" + s; return s; }
function dayStr(ms) {
  var d = new Date(ms);
  return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1, 2) + "-" + pad(d.getUTCDate(), 2);
}

// ===================== Cluster-Statistik =====================
function clusterStats(ph, tau0) {
  var M = ph.length, sum = 0, mn = ph[0], mx = ph[0], st = 0;
  for (var i = 0; i < M; i++) {
    var v = ph[i];
    sum += v;
    if (v < mn) mn = v;
    if (v > mx) mx = v;
    if (i > 0) st += Math.abs(v - ph[i - 1]);
  }
  var adev = [];
  for (var j = 0; j < TAUS.length; j++) {
    var m = TAUS[j], n = M - 2 * m, s = 0;
    for (var a = 0; a < n; a++) {
      var d = ph[a + 2 * m] - 2 * ph[a + m] + ph[a];   // ps
      s += d * d;
    }
    adev.push(Math.sqrt(s / (2 * n)) * 1e-12 / (m * tau0));
  }
  return { mean: sum / M, min: mn, max: mx, step: st / (M - 1), adev: adev };
}

// ===================== Dateiverwaltung =====================
var cur = { day: "", idx: { stat: 0, ev: 0 }, size: { stat: 0, ev: 0 } };
var KINDS = ["stat", "ev"];
var STAT_HEADER = "utc,tau0_s,mean_ps,min_ps,max_ps,mean_step_ps";
for (var j = 0; j < TAUS.length; j++) STAT_HEADER += ",adev_" + TAUS[j] + "tau0";
STAT_HEADER += ",block_events,cluster_event\n";

function filePath(kind, day, i) {
  return BASE_DIR + day + "/" + kind + "_" + pad(i, 3) + (kind == "stat" ? ".csv" : ".txt");
}

function purgeDay(day) {
  for (var a = 0; a < KINDS.length; a++) {
    var i = 0;
    while (fsExists(filePath(KINDS[a], day, i))) { fsDelete(filePath(KINDS[a], day, i)); i++; }
  }
}

function startDay(day, ms) {
  for (var k = 0; k < 4; k++) purgeDay(dayStr(ms - (RING_DAYS + k) * 86400000));
  for (var a = 0; a < KINDS.length; a++) {
    var i = 0;
    while (fsExists(filePath(KINDS[a], day, i + 1))) i++;
    var p = filePath(KINDS[a], day, i);
    cur.idx[KINDS[a]] = i;
    cur.size[KINDS[a]] = fsExists(p) ? fsSize(p) : 0;
  }
  cur.day = day;
}

function writeBlock(kind, text, ms) {
  var day = dayStr(ms);
  if (day != cur.day) startDay(day, ms);
  if (cur.size[kind] > 0 && cur.size[kind] + text.length > FILE_MAX) {
    cur.idx[kind]++; cur.size[kind] = 0;
  }
  if (cur.size[kind] == 0 && kind == "stat") text = STAT_HEADER + text;
  fsAppend(filePath(kind, day, cur.idx[kind]), text);
  cur.size[kind] += text.length;
}

var buf = { stat: "", ev: "" };
var lastFlush = Date.now();
function flush(kind, ms) {
  if (buf[kind].length > 0) { writeBlock(kind, buf[kind], ms); buf[kind] = ""; }
}
function flushAll(ms) { flush("stat", ms); flush("ev", ms); lastFlush = ms; }

// ===================== Scope / Messung Setup =====================
function setupScope() {
  Scope.Time.Rate.value = FS;
  Scope.Time.Samples.value = NS;
  Scope.Channel1.Range.value = VRANGE;  Scope.Channel1.Offset.value = 0;
  Scope.Channel2.Range.value = VRANGE;  Scope.Channel2.Offset.value = 0;
  Scope.Trigger.Source.text = "none";
  
  // Einmalig Starten, damit Mess-Pipeline im Gerät aktiv ist
  Scope.single();
  Scope.wait();
}

setupScope();

var sMeasure = 0, sFetch = 0, nT = 0;
var ph = [], tc0 = 0, blkEv = 0;
var ew = { m: 0, v: 0, n: 0 }, cl = { m: 0, v: 0, n: 0 };
var lastRawT = 0, lastRawEv = 0, lastCluT = 0, lastCluEv = 0;
var nBlocks = 0, tStart = Date.now();

// ===================== Hauptschleife (75 Hz Modus) =====================
while (true) {
  var t0 = Date.now();
  
  // 1. Nur die Messung triggern und sofort das hardware-berechnete Ergebnis holen (< 1 ms)
  Scope.single();
  if (!Scope.wait()) continue;
  
  var tM1 = Date.now();
  var phaseDeg = Scope.Channel1.measure("Phase"); // Liefert direkt Phasendifferenz Ch2-Ch1
  var tM2 = Date.now();
  
  sMeasure += tM2 - t0; nT++;

  // Umrechnung Grad -> dt in ps (analog zur vorherigen Logik)
  // phaseDeg / 360 * Periode -> Zeitfehler in ps
  var P = 1e12 / F0; // Periodendauer in ps (100.000 ps bei 10 MHz)
  var dt_raw = (phaseDeg / 360.0) * P;
  
  // Wrapping / Delay Korrektur wie im Original
  var d = dt_raw - DELAY_NOM_PS;
  // Falls die Hardware-Phase anders skaliert (z.B. -180 bis +180 Grad), hier anpassen:
  // d -= P * Math.round(d / P);
  var dt = DELAY_NOM_PS + d; // (oder direkt dt_raw je nach Hardware-Offset)

  nBlocks++;

  // --- Ereigniserkennung auf Blockebene ---
  var blockEvent = false;
  if (ew.n >= WARMUP) {
    var lim = Math.max(BLK_FLOOR_PS, BLK_SIGMA * Math.sqrt(ew.v));
    blockEvent = Math.abs(dt - ew.m) > lim;
  }
  if (ew.n == 0) { ew.m = dt; ew.v = 0; }
  else { var dd = dt - ew.m, al = 1 / 256; ew.m += al * dd; ew.v = (1 - al) * (ew.v + al * dd * dd); }
  ew.n++;
  if (blockEvent) blkEv++;

  // --- BEDIENGLICHER Rohdaten-Abruf bei Event oder periodischem Timer ---
  var t = Date.now();
  var why = "";
  if (blockEvent && t - lastRawEv >= RAW_EVENT_MIN_S * 1000) { why = "event"; lastRawEv = t; }
  else if (t - lastRawT >= RAW_PERIODIC_S * 1000) { why = "periodic"; }

  if (why != "") {
    lastRawT = t;
    var tF0 = Date.now();
    var x1 = Scope.Channel1.data;
    var x2 = Scope.Channel2.data;
    sFetch += Date.now() - tF0;

    if (x1 && x2 && x1.length >= NS && x2.length >= NS) {
      // Hilfsfunktion zum Packen der Integer (0.1 mV)
      var packInts = function(arr) {
        var a = new Array(NS);
        for (var i = 0; i < NS; i++) a[i] = Math.round(arr[i] * 1e4);
        return a.join(" ");
      };

      buf.ev += "#RAW utc=" + new Date(t).toISOString() + " reason=" + why +
                " dt_ps=" + dt.toFixed(2) + " n=" + NS + " unit=0.1mV\n" + 
                packInts(x1) + "\n" + packInts(x2) + "\n";
    }
  }

  // --- Cluster sammeln ---
  if (ph.length == 0) tc0 = t;
  ph.push(dt);

  if (ph.length == CLUSTER) {
    var tau0 = (t - tc0) / 1000 / (CLUSTER - 1);
    var st = clusterStats(ph, tau0);

    var cluEvent = false;
    if (cl.n >= 10) {
      var lim2 = Math.max(CLU_FLOOR_PS, CLU_SIGMA * Math.sqrt(cl.v));
      var spanLim = Math.max(CLU_SPAN_MIN_PS, CLU_SPAN_K * Math.sqrt(ew.v));
      cluEvent = (Math.abs(st.mean - cl.m) > lim2) || ((st.max - st.min) > spanLim);
    }
    
    if (cl.n == 0) { cl.m = st.mean; cl.v = 0; }
    else { var d2 = st.mean - cl.m, a2 = 1 / 32; cl.m += a2 * d2; cl.v = (1 - a2) * (cl.v + a2 * d2 * d2); }
    cl.n++;

    // Statistik-Record
    var line = new Date(tc0).toISOString() + "," + tau0.toFixed(6) + "," + st.mean.toFixed(2) + "," +
               st.min.toFixed(2) + "," + st.max.toFixed(2) + "," + st.step.toFixed(2);
    for (var j = 0; j < st.adev.length; j++) line += "," + st.adev[j].toExponential(3);
    line += "," + blkEv + "," + (cluEvent ? 1 : 0) + "\n";
    buf.stat += line;

    // Phasen-Cluster sichern (Event / Periodisch)
    var cwhy = "";
    if (cluEvent && t - lastCluEv >= CLU_EVENT_MIN_S * 1000) { cwhy = "event"; lastCluEv = t; }
    else if (t - lastCluT >= CLU_PERIODIC_S * 1000) { cwhy = "periodic"; }
    if (cwhy != "") {
      lastCluT = t;
      var pa = new Array(CLUSTER);
      for (var i = 0; i < CLUSTER; i++) pa[i] = ph[i].toFixed(1);
      buf.ev += "#CLUSTER utc=" + new Date(tc0).toISOString() + " reason=" + cwhy +
                " tau0_s=" + tau0.toFixed(6) + " n=" + CLUSTER + " unit=ps\n" + pa.join(" ") + "\n";
    }

    // Status-Log aktualisieren (zeigt nun deutlich höhere blocks/s)
    new File(BASE_DIR + "status.log").appendLine(
      new Date(t).toISOString() + "  mean=" + st.mean.toFixed(1) + " ps  span=" +
      (st.max - st.min).toFixed(1) + " ps  tau0=" + (tau0 * 1000).toFixed(2) + " ms  blocks/s=" +
      (nBlocks / ((t - tStart) / 1000)).toFixed(1) + " measure=" + (sMeasure/nT).toFixed(1) + " ms fetch=" + (sFetch/nT ? (sFetch/nT).toFixed(1) : "0.0") + " ms");
    
    sMeasure = sFetch = 0; nT = 0;
    ph = []; blkEv = 0;
  }

  // --- RAM-Block voll oder Zeitlimit: schreiben ---
  if (buf.stat.length >= RAM_MAX) flush("stat", t);
  if (buf.ev.length >= RAM_MAX) flush("ev", t);
  if (t - lastFlush >= FLUSH_S * 1000) flushAll(t);
}