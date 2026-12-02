// ===================== Modifizierte Hauptschleife (75 Hz fähig) =====================
setupScope();

var ph = [], tc0 = 0, blkEv = 0;
var ew = { m: 0, v: 0, n: 0 }, cl = { m: 0, v: 0, n: 0 };
var lastRawT = 0, lastRawEv = 0, lastCluT = 0, lastCluEv = 0;
var nBlocks = 0, tStart = Date.now();
var f0 = F0; // 10 MHz

while (true) {
  var t = Date.now();
  
  // 1. Schnelle Messung (Hardware-seitige Phasenbestimmung wie in 75Hz.js)
  Scope.single();
  if (!Scope.wait()) continue;
  
  var phaseDeg = Scope.Channel1.measure("Phase");
  // Umrechnung Grad -> Zeitfehler in ps (unter Berücksichtigung von DELAY_NOM_PS und Periodendauer)
  var dt_raw = (phaseDeg / 360.0) / f0 * 1e12; 
  var P = 1e12 / f0;
  var d = dt_raw - DELAY_NOM_PS;
  d -= P * Math.round(d / P);
  var dt = DELAY_NOM_PS + d;
  
  // Amplituden (können optional über .measure("Amplitude") oder grob geschätzt werden)
  var a1 = Scope.Channel1.measure("Amplitude") || 0;
  var a2 = Scope.Channel2.measure("Amplitude") || 0;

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

  // --- Sample-Datenblock sichern: NUR WENN EREIGNIS ODER PERIODISCH ---
  var why = "";
  if (blockEvent && t - lastRawEv >= RAW_EVENT_MIN_S * 1000) { why = "event"; lastRawEv = t; }
  else if (t - lastRawT >= RAW_PERIODIC_S * 1000) { why = "periodic"; }
  
  if (why != "") {
    lastRawT = t;
    // Erst jetzt im Bedarfsfall die 12.000 Samples holen!
    var d1 = Scope.Channel1.data, d2 = Scope.Channel2.data;
    if (d1 && d2 && d1.length >= NS && d2.length >= NS) {
      buf.ev += "#RAW utc=" + new Date(t).toISOString() + " reason=" + why +
                " dt_ps=" + dt.toFixed(2) + " a1_V=" + a1.toFixed(4) + " a2_V=" + a2.toFixed(4) +
                " n=" + NS + " unit=0.1mV\n" + packInts(d1) + "\n" + packInts(d2) + "\n";
    }
  }

  // --- Cluster sammeln (läuft nun mit ~75 Hz statt ~5,3 Hz!) ---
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
      (st.max - st.min).toFixed(1) + " ps  tau0=" + (tau0 * 1000).jsdelivr + " ms  blocks/s=" +
      (nBlocks / ((t - tStart) / 1000)).toFixed(1) + " (75Hz mode active)");
    
    nBlocks = 0; tStart = Date.now();
    ph = []; blkEv = 0;
  }

  // --- RAM-Block voll oder Zeitlimit ---
  if (buf.stat.length >= RAM_MAX) flush("stat", t);
  if (buf.ev.length >= RAM_MAX) flush("ev", t);
  if (t - lastFlush >= FLUSH_S * 1000) flushAll(t);
}