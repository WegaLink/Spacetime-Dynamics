// ===================== Scope & Messung =====================
var F0 = 10e6;                                    // Signalfrequenz 10 MHz
var DELAY_NOM_PS = 5000;                          // Nullmessung ca. 5 ns
var P = 1e12 / F0;                                // Periodendauer in ps

function setupScope() {
  Scope.Time.Rate.value = FS;
  Scope.Time.Samples.value = NS;
  Scope.Channel1.Range.value = VRANGE;  Scope.Channel1.Offset.value = 0;
  Scope.Channel2.Range.value = VRANGE;  Scope.Channel2.Offset.value = 0;
  Scope.Trigger.Source.text = "none";
}

var sAcquire = 0, nT = 0;

// Schnelle Erfassung: Holt nur den fertigen Phasenwert direkt vom Gerät (< 1 ms)
function acquireFast() {
  var t0 = Date.now();
  Scope.single();
  if (!Scope.wait()) return null;
  
  // Holt den Phasenwert in Grad (Geräte-interne Berechnung)
  var phaseDeg = Scope.Channel1.measure("Phase"); 
  sAcquire += Date.now() - t0;
  
  // Umrechnung Grad -> dt in ps (analog zur DFT im Originalskript)
  // phaseDeg / 360 * P entspricht dem Zeitversatz
  var dt = (phaseDeg / 360.0) * P;
  
  // Periodensprung-Korrektur (Unwrapping um Modulo P)
  var d = dt - DELAY_NOM_PS;
  d -= P * Math.round(d / P);
  dt = DELAY_NOM_PS + d;
  
  return dt;
}

// Teure Rohdaten-Erfassung: Nur bei Events aufrufen!
function acquireRawData() {
  Scope.single();
  Scope.wait();
  var d1 = Scope.Channel1.data;
  var d2 = Scope.Channel2.data;
  
  // Amplituden näherungsweise bestimmen (Peak / RMS oder einfache Skalierung)
  return {
    x1: d1, x2: d2,
    a1: 0.0, // Optional: Amplituden-Extraktion falls benötigt
    a2: 0.0
  };
}

function packInts(x) {
  var a = new Array(x.length);
  for (var i = 0; i < x.length; i++) a[i] = Math.round(x[i] * 1e4);
  return a.join(" ");
}

// ===================== Hauptschleife (High-Speed) =====================
setupScope();

var ph = [], tc0 = 0, blkEv = 0;
var ew = { m: 0, v: 0, n: 0 }, cl = { m: 0, v: 0, n: 0 };
var lastRawT = 0, lastRawEv = 0, lastCluT = 0, lastCluEv = 0;
var nBlocks = 0, tStart = Date.now();

while (true) {
  var t = Date.now();
  
  // 1. Ultraschnelle Phasenmessung (~75 Hz möglich)
  var dtVal = acquireFast();
  if (dtVal === null) continue;
  nBlocks++;
  nT++;

  // --- Ereigniserkennung auf Blockebene ---
  var blockEvent = false;
  if (ew.n >= WARMUP) {
    var lim = Math.max(BLK_FLOOR_PS, BLK_SIGMA * Math.sqrt(ew.v));
    blockEvent = Math.abs(dtVal - ew.m) > lim;
  }
  if (ew.n == 0) { ew.m = dtVal; ew.v = 0; }
  else { var dd = dtVal - ew.m, al = 1 / 256; ew.m += al * dd; ew.v = (1 - al) * (ew.v + al * dd * dd); }
  ew.n++;
  if (blockEvent) blkEv++;

  // --- Sample-Datenblock NUR BEI EVENT oder periodisch abrufen ---
  var why = "";
  if (blockEvent && t - lastRawEv >= RAW_EVENT_MIN_S * 1000) { why = "event"; lastRawEv = t; }
  else if (t - lastRawT >= RAW_PERIODIC_S * 1000) { why = "periodic"; }

  if (why != "") {
    lastRawT = t;
    var raw = acquireRawData(); // Jetzt erst werden die 2x 12.000 Samples geholt!
    buf.ev += "#RAW utc=" + new Date(t).toISOString() + " reason=" + why +
              " dt_ps=" + dtVal.toFixed(2) + " n=" + NS + " unit=0.1mV\n" + 
              packInts(raw.x1) + "\n" + packInts(raw.x2) + "\n";
  }

  // --- Cluster sammeln ---
  if (ph.length == 0) tc0 = t;
  ph.push(dtVal);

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

    // Statistik-Record schreiben
    var line = new Date(tc0).toISOString() + "," + tau0.toFixed(6) + "," + st.mean.toFixed(2) + "," +
               st.min.toFixed(2) + "," + st.max.toFixed(2) + "," + st.step.toFixed(2);
    for (var j = 0; j < st.adev.length; j++) line += "," + st.adev[j].toExponential(3);
    line += "," + blkEv + "," + (cluEvent ? 1 : 0) + "\n";
    buf.stat += line;

    // Phasen-Cluster sichern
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

    new File(BASE_DIR + "status.log").appendLine(
      new Date(t).toISOString() + "  mean=" + st.mean.toFixed(1) + " ps  span=" +
      (st.max - st.min).toFixed(1) + " ps  tau0=" + (tau0 * 1000).toFixed(2) + " ms  blocks/s=" +
      (nBlocks / ((t - tStart) / 1000)).toFixed(1) + " acq_avg_ms=" + (sAcquire/nT).toFixed(1));
    
    sAcquire = 0; nT = 0;
    ph = []; blkEv = 0;
  }

  // --- Flush-Logik wie gehabt ---
  if (buf.stat.length >= RAM_MAX) flush("stat", t);
  if (buf.ev.length >= RAM_MAX) flush("ev", t);
  if (t - lastFlush >= FLUSH_S * 1000) flushAll(t);
}