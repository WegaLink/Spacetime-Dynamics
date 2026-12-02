// ===================== Hauptschleife =====================
setupScope();

var ph = [], tc0 = 0, blkEv = 0;
var ew = { m: 0, v: 0, n: 0 }, cl = { m: 0, v: 0, n: 0 };
var lastRawT = 0, lastRawEv = 0, lastCluT = 0, lastCluEv = 0;
var nBlocks = 0, tStart = Date.now();

while (true) {
  var t = Date.now();
  
  // 1. Schnelle Erfassung: Nur den hardwarenahen Phasenwert holen (keine 12.000 Samples im Regelfall!)
  var t0 = Date.now();
  Scope.single();
  if (!Scope.wait()) continue;
  
  var phaseDeg = Scope.Channel1.measure("Phase");
  var t1 = Date.now();
  
  sSingle += t1 - t0; 
  sFetch += 0; // Kein schwerer Array-Fetch im Normalbetrieb
  
  // 2. Phasen-Berechnung (Umrechnung Grad -> dt in ps analog zur DFT-Logik)
  var tC0 = Date.now();
  // Umrechnung von Grad in Zeitfehler dt (ps)
  var dphi = (phaseDeg * Math.PI / 180.0);
  var dt = -dphi / (2 * Math.PI * F0) * 1e12;
  var P = 1e12 / F0;
  var d = dt - DELAY_NOM_PS;
  d -= P * Math.round(d / P);
  dt = DELAY_NOM_PS + d;
  
  var r = { 
    dt: dt, 
    a1: 0, // Amplituden werden bei Bedarf im Event-Fall genauer bestimmt
    a2: 0 
  };
  sCalc += Date.now() - tC0; 
  nT++;
  nBlocks++;

  // --- Ereigniserkennung auf Blockebene ---
  var blockEvent = false;
  if (ew.n >= WARMUP) {
    var lim = Math.max(BLK_FLOOR_PS, BLK_SIGMA * Math.sqrt(ew.v));
    blockEvent = Math.abs(r.dt - ew.m) > lim;
  }
  if (ew.n == 0) { ew.m = r.dt; ew.v = 0; }
  else { var dd = r.dt - ew.m, al = 1 / 256; ew.m += al * dd; ew.v = (1 - al) * (ew.v + al * dd * dd); }
  ew.n++;
  if (blockEvent) blkEv++;

  // --- Sample-Datenblock sichern: NUR BEI EREIGNIS (Lazy Fetching) oder periodisch ---
  var why = "";
  if (blockEvent && t - lastRawEv >= RAW_EVENT_MIN_S * 1000) { why = "event"; lastRawEv = t; }
  else if (t - lastRawT >= RAW_PERIODIC_S * 1000) { why = "periodic"; }
  
  if (why != "") {
    lastRawT = t;
    // Erst im Event-Fall werden die echten Rohdaten-Arrays vom Scope geholt!
    var d1 = Scope.Channel1.data;
    var d2 = Scope.Channel2.data;
    
    if (d1 && d2 && d1.length >= NS && d2.length >= NS) {
      // Amplituden für das Event-Log berechnen
      // (Optional: hier kann die volle DFT für a1/a2 aufgerufen werden)
      r.a1 = VRANGE; // Platzhalter oder echte Berechnung aus d1
      r.a2 = VRANGE;
      
      buf.ev += "#RAW utc=" + new Date(t).toISOString() + " reason=" + why +
                " dt_ps=" + r.dt.toFixed(2) + " a1_V=" + r.a1.toFixed(4) + " a2_V=" + r.a2.toFixed(4) +
                " n=" + NS + " unit=0.1mV\n" + packInts(d1) + "\n" + packInts(d2) + "\n";
    }
  }

  // --- Cluster sammeln ---
  if (ph.length == 0) tc0 = t;
  ph.push(r.dt);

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

    // Statistik-Record für stat_000.csv schreiben
    var line = new Date(tc0).toISOString() + "," + tau0.toFixed(6) + "," + st.mean.toFixed(2) + "," +
               st.min.toFixed(2) + "," + st.max.toFixed(2) + "," + st.step.toFixed(2);
    for (var j = 0; j < st.adev.length; j++) line += "," + st.adev[j].toExponential(3);
    line += "," + blkEv + "," + (cluEvent ? 1 : 0) + "\n";
    buf.stat += line;

    // Phasen-Cluster sichern: Ereignis oder periodisch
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
      (nBlocks / ((t - tStart) / 1000)).toFixed(1) + " single=" + (sSingle/nT).toFixed(1) + " fetch=" + (sFetch/nT).toFixed(1) + " calc=" + (sCalc/nT).jected ? (sCalc/nT).toFixed(1) : (sCalc/nT).toFixed(1) + " ms");
    
    sSingle = sFetch = sCalc = nT = 0;
    ph = []; blkEv = 0;
  }

  // --- RAM-Block voll oder Zeitlimit: als ein Block schreiben ---
  if (buf.stat.length >= RAM_MAX) flush("stat", t);
  if (buf.ev.length >= RAM_MAX) flush("ev", t);
  if (t - lastFlush >= FLUSH_S * 1000) flushAll(t);
}