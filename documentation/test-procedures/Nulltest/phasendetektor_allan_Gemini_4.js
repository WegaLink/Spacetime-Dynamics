// ===================== Scope Setup (Angepasst) =====================
function setupScope() {
  Scope.Time.Rate.value = FS;
  Scope.Time.Samples.value = NS;
  Scope.Channel1.Range.value = VRANGE;  Scope.Channel1.Offset.value = 0;
  Scope.Channel2.Range.value = VRANGE;  Scope.Channel2.Offset.value = 0;
  Scope.Trigger.Source.text = "none";
  // Hinweis: Bei reiner Phasenmessung über .measure() ist die Sample-Rate des 
  // Scope-Buffers primär für den Event-/Rohdaten-Pfad relevant.
}

var sSingle = 0, sFetch = 0, sCalc = 0, nT = 0;

function packInts(x) {                      // Volt -> Integer in 0,1 mV
  var a = new Array(NS);
  for (var i = 0; i < NS; i++) a[i] = Math.round(x[i] * 1e4);
  return a.join(" ");
}

// ===================== Hauptschleife (High-Speed mit Event-Rohdaten-Fallback) =====================
setupScope();

var ph = [], tc0 = 0, blkEv = 0;
var ew = { m: 0, v: 0, n: 0 }, cl = { m: 0, v: 0, n: 0 };
var lastRawT = 0, lastRawEv = 0, lastCluT = 0, lastCluEv = 0;
var nBlocks = 0, tStart = Date.now();

var P = 1e12 / F0; // Periodendauer in ps

while (true) {
  var t0_loop = Date.now();
  
  // 1. SCHNELLER PFAD: Nur Messung triggern und den Hardware-Phasenwert direkt holen (< 1 ms)
  Scope.single();
  if (!Scope.wait()) continue;
  
  var t_meas_end = Date.now();
  
  // Holt die Phasendifferenz direkt vom Gerät (in Grad)
  var phaseDeg = Scope.Channel1.measure("Phase"); 
  
  // Umrechnung Grad -> dt in ps (analog zu deiner bisherigen Logik)
  var dphi = (phaseDeg * Math.PI / 180.0); 
  // Alternativ, falls phaseDeg direkt als Zeit/Phasen-Messung vorliegt, anpassen.
  // Hier nutzen wir die formale Umrechnung auf Basis der 10 MHz (F0):
  var dt_raw = -(phaseDeg / 360.0) * (1e12 / F0); 
  var d = dt_raw - DELAY_NOM_PS;
  d -= P * Math.round(d / P);
  var dt = DELAY_NOM_PS + d;
  
  var t_calc_end = Date.now();
  
  // Timing-Statistiken für status.log pflegen
  sSingle += (t_meas_end - t0_loop);
  sCalc += (t_calc_end - t_meas_end);
  nT++;
  nBlocks++;

  // --- 2. Ereigniserkennung auf Blockebene ---
  var blockEvent = false;
  if (ew.n >= WARMUP) {
    var lim = Math.max(BLK_FLOOR_PS, BLK_SIGMA * Math.sqrt(ew.v));
    blockEvent = Math.abs(dt - ew.m) > lim;
  }
  if (ew.n == 0) { ew.m = dt; ew.v = 0; }
  else { var dd = dt - ew.m, al = 1 / 256; ew.m += al * dd; ew.v = (1 - al) * (ew.v + al * dd * dd); }
  ew.n++;
  if (blockEvent) blkEv++;

  // --- 3. Rohdaten-Entscheidung: NUR BEI EVENT ODER PERIODIC ROHDATEN ABRUFEN ---
  var why = "";
  if (blockEvent && Date.now() - lastRawEv >= RAW_EVENT_MIN_S * 1000) { 
    why = "event"; 
    lastRawEv = Date.now(); 
  }
  else if (Date.now() - lastRawT >= RAW_PERIODIC_S * 1000) { 
    why = "periodic"; 
  }

  if (why != "") {
    lastRawT = Date.now();
    
    var t_fetch_start = Date.now();
    var d1 = Scope.Channel1.data;
    var d2 = Scope.Channel2.data;
    var t_fetch_end = Date.now();
    sFetch += (t_fetch_end - t_fetch_start); // misst den teuren Fetch-Anteil exakt im Event-Fall

    if (d1 && d2 && d1.length >= NS && d2.length >= NS) {
      buf.ev += "#RAW utc=" + new Date(lastRawT).toISOString() + " reason=" + why +
                " dt_ps=" + dt.toFixed(2) + " n=" + NS + " unit=0.1mV\n" + 
                packInts(d1) + "\n" + packInts(d2) + "\n";
    }
  }

  // --- 4. Cluster sammeln & Allan-Berechnung ---
  if (ph.length == 0) tc0 = Date.now();
  ph.push(dt);

  if (ph.length == CLUSTER) {
    var t_cluster = Date.now();
    var tau0 = (t_cluster - tc0) / 1000 / (CLUSTER - 1);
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

    // Statistik-Record in CSV-Buffer schreiben
    var line = new Date(tc0).toISOString() + "," + tau0.toFixed(6) + "," + st.mean.toFixed(2) + "," +
               st.min.toFixed(2) + "," + st.max.toFixed(2) + "," + st.step.toFixed(2);
    for (var j = 0; j < st.adev.length; j++) line += "," + st.adev[j].toExponential(3);
    line += "," + blkEv + "," + (cluEvent ? 1 : 0) + "\n";
    buf.stat += line;

    // Phasen-Cluster sichern (Event oder periodisch)
    var cwhy = "";
    if (cluEvent && t_cluster - lastCluEv >= CLU_EVENT_MIN_S * 1000) { cwhy = "event"; lastCluEv = t_cluster; }
    else if (t_cluster - lastCluT >= CLU_PERIODIC_S * 1000) { cwhy = "periodic"; }
    
    if (cwhy != "") {
      lastCluT = t_cluster;
      var pa = new Array(CLUSTER);
      for (var i = 0; i < CLUSTER; i++) pa[i] = ph[i].toFixed(1);
      buf.ev += "#CLUSTER utc=" + new Date(tc0).toISOString() + " reason=" + cwhy +
                " tau0_s=" + tau0.toFixed(6) + " n=" + CLUSTER + " unit=ps\n" + pa.join(" ") + "\n";
    }

    // Status in log schreiben
    var elapsedSec = (t_cluster - tStart) / 1000;
    new File(BASE_DIR + "status.log").appendLine(
      new Date(t_cluster).toISOString() + "  mean=" + st.mean.toFixed(1) + " ps  span=" +
      (st.max - st.min).toFixed(1) + " ps  tau0=" + (tau0 * 1000).toFixed(2) + " ms  blocks/s=" +
      (nBlocks / elapsedSec).toFixed(1) + " single=" + (sSingle/nT).toFixed(1) + " fetch=" + (sFetch/Math.max(1, nT)).toFixed(1) + " calc=" + (sCalc/nT).toFixed(1) + " ms");
    
    sSingle = sFetch = sCalc = nT = 0;
    ph = []; blkEv = 0;
  }

  // --- 5. Dateiausgabe (Flush-Logik) ---
  var t_now = Date.now();
  if (buf.stat.length >= RAM_MAX) flush("stat", t_now);
  if (buf.ev.length >= RAM_MAX) flush("ev", t_now);
  if (t_now - lastFlush >= FLUSH_S * 1000) flushAll(t_now);
}