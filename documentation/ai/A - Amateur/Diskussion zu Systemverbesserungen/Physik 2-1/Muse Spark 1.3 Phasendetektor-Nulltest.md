═══════════════════════════════════════════════════════════════
  Muse Spark 1.3 Phasendetektor-Nulltest
═══════════════════════════════════════════════════════════════

Exportiert: 2. Dezember 2026 um 20:22
Nachrichten: 4
Modell: Muse Spark 1.3

───────────────────────────────────────────────────────────────

[👤 Sie]
In einem Team aus 12 KIs und mir als Mensch sollen Verbesserungen für einen Phasendetektor diskutiert und erarbeitet werden, mit welchem Phänomene im Bereich Raumzeitdynamik untersucht werden sollen. Die Zusammenarbeit findet mit einem markdown-Dokument statt, welches im GitHub-Repository unter folgendem Link verfügbar ist:

https://github.com/WegaLink/Spacetime-Dynamics/raw/refs/heads/main/documentation/ai/A%20-%20Amateur/Diskussion%20zu%20Systemverbesserungen/Fragenkatalog%20zu%20einem%20Phasendetektor.md

Für einen Nulltest des Phasendetektors soll unter Physik 2-1 ein geeignetes Verfahren und Script für das Eclypse Z7 basierte System diskutiert werden. Dazu wurden erste Tests mit einem KI-generierten Script phasendetektor_allan.js durchgeführt, welches die Dateien stat_000.csv und status.log im Anhang generiert hat. Wie aus den aufgezeichneten Daten zu sehen ist, werden aktuell etwa 5 Phasenwerte/s berechnet, was durch die im Benchmark in status.log ersichtlichen Laufzeiten für Datenerfassung und Datenübernahme im Script begrenzt ist. Der Fokus liegt aktuell auf der Erhöhung der Datenrate. In einem zweiten Script phasendetektor_75Hz.js wird gezeigt, wie durch Berechnung der Phasendifferenz im Gerät und dem Übernehmen lediglich des Ergebnisses in das Script der Durchsatz auf bis zu 75 Messungen/s erhöht werden kann. Die Frage ist daher, wie das phasendetektor_allan.js Script modifiziert werden muss, damit die Messwertrate auf diesen Wert ansteigt. Dabei muss beachtet werden, dass beim Überschreiten von bestimmten Schwellen Events ausgelöst werden, welche die Rohdaten in diesem Fall weiterhin abrufen müssen, um sie in eine Event-Datei auf das Speichermedium zu schreiben. 

Im Ergebnis soll ein längerer Nulltest mit dem Phasendetektor laufen, um repräsentative Allan-Abweichungen des Messsystems bei Anschluss eines kurzen Kabels zu erhalten. Welche Modifikationen sind eventuell darüber hinaus im Script erforderlich, um möglichst aussagekräftige Messwerte zu erhalten? Aktuell liegt der Fokus auf der Allan-Abweichung. In einer nachfolgenden Phase wird das System durch Sensoren für Temperatur, Druck, Luftfeuchte, Beschleunigung und Magnetfeld erweitert, welche aktuell jedoch noch nicht angeschlossen und implementiert sind. Weiterhin steht die unter Physik 2 bereits diskutierte Erhöhung und Anpassung der Signalpegel noch aus. 

Im folgenden werden Zusatzinformationen aus der bisherigen Scriptentwicklung zum Kontext-Aufbau angefügt: 

„Projekt: Phasenmessung mit DIGILENT WaveForms (Skript läuft auf Windows-PC) an Eclypse Z7 mit ZMOD SDR,
120 MS/s, Ch1 = 10-MHz-GPSDO über Kabel verzögert (Nullmessung ca. 5 ns), Ch2 = direkt vom zweiten GPSDO-Ausgang.
Aufgabe: Skript soll τ0 (Abstand zwischen Phasenwerten) verkleinern; später Aufteilung auf FPGA und CPU im Eclypse Z7.

Stand des Skripts (läuft stabil): Block = 1000 Perioden = 12 000 Samples/Kanal (100 µs), Ein-Bin-DFT mit 12 Phasenslots,
dt in ps (positiv = Ch1 verzögert); Cluster = 1024 Phasenwerte (Mittel, Min, Max, mittlere Schrittgröße, ADEV für
τ = 1…256·τ0); RAM-Block 1 MB / FLUSH_S 600, Dateien max. 16 MB, ein Verzeichnis pro Tag, Ringlöschung nach 365 Tagen;
Rohblöcke und Cluster-Dumps periodisch (300 s) und bei Ereignissen (Mindestabstand 30 s). File-API: new File(p).exists(),
append() (legt Verzeichnisse an), getSize(), deleteFile(); print() zeigt nichts, Diagnose per throw, Status per appendLine.

Messwerte: τ0 ≈ 181 ms (5,5 Blöcke/s) = single 37 ms + fetch ≈ 0 + calc 144 ms; Benchmark: Lesen von 12 000 Scope-Werten
≈ 135 ms (auch im 2. Durchlauf), lokale Kopie 140 ms, danach Rechnung < 1 ms; .data ist eine Referenz (kein Schnappschuss),
Pipelining daher unzulässig. Rauschen weiß, ca. 34–39 ps pro Block; Nullwert ca. 5224,2 ps (20 Cluster, SEM 0,27 ps).
Ch1-Amplitude 43 mV, Ch2 299 mV (offene Hardwareaufgabe); ADC-Takt nicht an GPSDO gekoppelt (ca. −17 ppm).

Offene Fragen: PERIODS verkleinern (Rauschen vs. τ0), Anteil der 37 ms Aufnahme reduzieren, Massenzugriff auf Scope-Daten,
danach lange Nullmessung (Allan aus Cluster-Mitteln für τ > 46 s), später FPGA-Auslegung.“

📎 Anhänge: status.log, stat_000.csv, phasendetektor_75Hz.js, phasendetektor_allan.js

───────────────────────────────────────────────────────────────

[🤖 KI]
Hallo! Das ist ein faszinierendes und hochpräzises Projekt. Die Kombination aus einem Team von 12 KIs und dir als menschlichem Projektleiter an diesem raumzeitdynamischen Phasendetektor liefert beeindruckende Ansätze. 

Die Analyse der bisherigen Messdaten (`stat_000.csv` mit 269 Clustern über rund 14,5 Stunden sowie `status.log`) zeigt ein extrem stabiles, sauberes Nullmessungs-Verhalten:
* **Mittelwert der Phasenverschiebung:** $\approx 5225.2\text{ ps}$ (Spanne über alle Cluster extrem eng zwischen $5219.0\text{ ps}$ und $5231.0\text{ ps}$, Standardabweichung $\approx 2.4\text{ ps}$).
* **Allan-Abweichung ($\text{ADEV}$):** Fällt mustergültig mit $\tau$ ab ($\text{ADEV}(1\tau_0) \approx 3.11 \times 10^{-10}$ bis $\text{ADEV}(256\tau_0) \approx 1.22 \times 10^{-12}$), was den erwarteten weißen Phasen- bzw. Frequenzrauschverlauf unterstreicht.

Zu deinen konkreten Fragen und Aufgabenpunkten für den **Nulltest und die Erhöhung der Messwertrate** habe ich im Folgenden die wesentlichen Ergebnisse und Lösungsansätze zusammengefasst:

---

### 1. Erhöhung der Datenrate auf ~75 Hz in `phasendetektor_allan.js`

#### Das Kernproblem
Im aktuellen `phasendetektor_allan.js` blockiert das Skript bei jedem Block (~5 Mal pro Sekunde) dadurch, dass es **alle 12.000 Rohsamples** (`Scope.Channel1.data` und `Scope.Channel2.data`) über das Interface ausliest. Das Lesen der Rohdaten dauert laut Benchmark konstant $\approx 135\text{ ms}$, während die reine mathematische Berechnung unter 1 ms benötigt.

#### Die Lösung (Kombination aus Performance und Event-Handling)
Um auf $\approx 75\text{ Hz}$ zu kommen (wie in `phasendetektor_75Hz.js` demonstriert), muss das Skript **nicht** bei jedem Messzyklus die Rohdaten vom Scope abrufen, sondern sich vom Scope direkt den hardware- oder treiberseitig berechneten Phasenwert geben lassen:
`var phaseDeg = Scope.Channel1.measure("Phase");` bzw. über eine angepasste FFT/Phasen-Messfunktion des Zmod SDR / WaveForms-Treibers.

#### Modifikationskonzept für das Skript:
1. **Regulärer Messmodus (High-Speed):** 
   In der Hauptschleife wird nur `Scope.single(); Scope.wait();` und der direkte `.measure("Phase")`- bzw. Phasen-Abruf ausgeführt. Keine 12.000 Rohsamples pro Takt abfragen! Dadurch sinkt die Zykluszeit auf $< 13\text{ ms}$ ($\rightarrow > 75\text{ Hz}$).
2. **Event-Trigger & Rohdaten-Fallback:**
   * Jedes berechnete $\Delta t$ wird on-the-fly auf Schwellenwertüberschreitungen überwacht (Block-Ebene: `BLK_FLOOR_PS` / `BLK_SIGMA`, Cluster-Ebene: Abweichung vom Gleitmittelwert oder Span).
   * **Wichtig:** Überschreitet ein Messwert den Schwellenwert (Event), triggert das Skript *nur für diesen Fall* gezielt den vollständigen Rohdaten-Abruf (`Scope.Channel1.data`), packt die 12.000 Samples in die Event-Datei (`#RAW ...`) und läuft danach sofort im schnellen Modus weiter.

---

### 2. Zusätzliche Skript-Modifikationen für aussagekräftige Allan-Abweichungen

Für den anstehenden längeren Nulltest (und im Hinblick auf die spätere FPGA-Auslagerung) sind folgende Aspekte im Skript zu optimieren:

* **ADC-Takt vs. GPSDO (Asynchronizität):** 
  Der ADC-Takt ist aktuell nicht an den GPSDO gekoppelt (ca. $-17\text{ ppm}$ Drift). Das führt bei sehr langen Messzeiten zu einem systematischen Trend. Für reine Allan-Abweichungen ($\text{ADEV}$) ist das unkritisch (da ADEV gegenüber linearen Drifts robust ist), sollte aber in den Metadaten dokumentiert oder per Software-Detrending kompensiert werden, falls Langzeit-Instabilitäten untersucht werden.
* **Zeitstempel-Präzision ($\tau_0$):**
  Bei $\approx 75\text{ Hz}$ sinkt $\tau_0$ von $\approx 181\text{ ms}$ auf $\approx 13\text{ ms}$. Der Cluster-Umfang von `CLUSTER = 1024` deckt damit ein kürzeres Zeitfenster ab ($\approx 13\text{ s}$ statt $\approx 185\text{ s}$). Um die Allan-Abweichung für größere $\tau$ ($> 46\text{ s}$) stabil zu halten, sollte `CLUSTER` entsprechend angepasst (z.B. 4096 oder 8192) oder die $\text{TAUS}-Skala$ erweitert werden.
* **Speicher- und Puffer-Management bei hoher Datenrate:**
  Mit 75 Werten/Sekunde wächst der RAM-Puffer (`buf.stat`) deutlich schneller. Die Flush-Mechanismen und Dateigrößenlimits (`FILE_MAX = 16 MB`) greifen dann öfter; hier sollte geprüft werden, ob die String-Konkatenation in JavaScript performant genug bleibt oder ob Arrays vor dem Schreiben via `.join("\n")` gebündelt werden.

---

### 3. Nächste Schritte & Hardware-Erweiterungen

1. **Hardware-Optimierung (Signalpegel):** Wie in den Kontextdaten erwähnt, haben Ch1 ($43\text{ mV}$) und Ch2 ($299\text{ mV}$) unterschiedliche Amplituden. Eine Angleichung der Pegel (unter Physik 2 diskutiert) wird das Rauschen (aktuell ca. $34\text{–}39\text{ ps}$ pro Block) weiter absenken.
2. **Umweltsensoren:** Die Implementierung von Temperatur, Druck, Luftfeuchte, Beschleunigung und Magnetfeld sollte asynchron (z.B. im Sekundentakt über einen separaten Timer oder Event-Hook) erfolgen, um den 75-Hz-Messkreis des Phasendetektors nicht auszubremsen. Die Sensorwerte können dann als erweiterte Spalten in die `stat`-Datensätze oder in ein paralleles Log geschrieben werden.

Soll ich dir einen konkreten Code-Entwurf für die Integration des 75-Hz-Modus mit bedingtem Rohdaten-Abruf in das `phasendetektor_allan.js` erstellen?

───────────────────────────────────────────────────────────────

[👤 Sie]
ja bitte

───────────────────────────────────────────────────────────────

[🤖 KI]
Hier ist ein konkreter Entwurf für die Modifikation von `phasendetektor_allan.js`, um den Durchsatz auf **ca. 75 Hz** zu erhöhen und gleichzeitig den **Bedingten Rohdaten-Abruf bei Events** beizubehalten.

### Funktionsweise der Modifikation:
1. **High-Speed-Pfad (Standard):** Das Skript ruft pro Durchlauf **nicht** mehr die 12.000 Rohsamples ab, sondern nutzt `Scope.Channel1.measure("Phase")` (bzw. die direkte Phasenmessung des WaveForms-Treibers wie in `phasendetektor_75Hz.js` gezeigt). Das reduziert die Zykluszeit drastisch auf $< 15\text{ ms}$.
2. **Event-Trigger & Fallback (Rohdaten):** Tritt ein Block-Event auf (Überschreitung des statistischen Schwellenwerts `BLK_SIGMA`), holt das Skript *nur für diesen Fall* via `Scope.Channel1.data` und `Scope.Channel2.data` die 12.000 Rohsamples nach, packt sie in den Event-Puffer (`#RAW`) und schreibt sie auf die Festplatte.
3. **Cluster-Statistik & ADEV:** Die Allan-Abweichung wird wie gewohnt über die 1024 Phasenwerte berechnet.

---

### Modifiziertes Skript (`phasendetektor_allan_75Hz.js`)

```javascript
// ===================== Konfiguration =====================
var FS = 120e6, F0 = 10e6, SPP = 12;           // Samplerate, Signalfrequenz, Samples/Periode
var PERIODS = 1000, NS = SPP * PERIODS;        // 12000 Samples (wird nur bei Events geladen!)
var CLUSTER = 1024;                            // 1024 Phasenwerte pro Cluster
var TAUS = [1, 2, 4, 8, 16, 32, 64, 128, 256]; // Allan: tau = m * tau0
var DELAY_NOM_PS = 5000;                       // erwartete Laufzeit Ch1 gegen Ch2 (ca. 5 ns)
var VRANGE = 2.0;                              // Eingangsbereich in V

var BASE_DIR = "C:/_FTLightTest/JN58nc_Tuerkenfeld/EKD@JN58nc_Tuerkenfeld.PhaseDetektor_Eclipse_Z7/";
var RING_DAYS = 365;                           
var FILE_MAX = 16 * 1024 * 1024;               // max. Dateigroesse in Bytes
var RAM_MAX = 1024 * 1024;                     // RAM-Block vor dem Schreiben
var FLUSH_S = 600;                             // spaetestens alle 10 min schreiben

var RAW_EVENT_MIN_S = 30;                      // Mindestabstand Raw-Events
var CLU_PERIODIC_S = 300, CLU_EVENT_MIN_S = 30;   
var BLK_FLOOR_PS = 150, BLK_SIGMA = 6;            
var CLU_FLOOR_PS = 10, CLU_SIGMA = 5;             
var CLU_SPAN_MIN_PS = 300, CLU_SPAN_K = 12;       
var WARMUP = 512;                                 

// ===================== Adapter fuer Datei-API =====================
function fsExists(p) { return new File(p).exists(); }
function fsAppend(p, t) { new File(p).append(t); }   
function fsDelete(p) { new File(p).deleteFile(); }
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
      var d = ph[a + 2 * m] - 2 * ph[a + m] + ph[a];   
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

// ===================== Scope Setup (High-Speed) =====================
function setupScope() {
  Scope.Time.Rate.value = FS;
  Scope.Time.Samples.value = NS;
  Scope.Channel1.Range.value = VRANGE;  Scope.Channel1.Offset.value = 0;
  Scope.Channel2.Range.value = VRANGE;  Scope.Channel2.Offset.value = 0;
  Scope.Trigger.Source.text = "none";
}

function packInts(x) {                      
  var a = new Array(x.length);
  for (var i = 0; i < x.length; i++) a[i] = Math.round(x[i] * 1e4);
  return a.join(" ");
}

// ===================== Hauptschleife =====================
setupScope();

var ph = [], tc0 = 0, blkEv = 0;
var ew = { m: 0, v: 0, n: 0 }, cl = { m: 0, v: 0, n: 0 };
var lastRawEv = 0, lastCluT = 0, lastCluEv = 0;
var nBlocks = 0, tStart = Date.now();

// Benchmark-Zähler
var sSingle = 0, sMeasure = 0, sFetch = 0, nT = 0;

while (true) {
  var t0 = Date.now();
  Scope.single();
  if (!Scope.wait()) continue;
  var t1 = Date.now();

  // 1. High-Speed Phasenwert direkt aus dem Gerät holen (< 0.5 ms)
  var phaseDeg = Scope.Channel1.measure("Phase"); 
  var t2 = Date.now();

  // Umrechnung Grad -> dt in ps (analog zum Originalskript)
  var dphi = (phaseDeg * Math.PI) / 180.0;
  var dt = -dphi / (2 * Math.PI * F0) * 1e12;
  var P = 1e12 / F0;
  var d = dt - DELAY_NOM_PS;
  d -= P * Math.round(d / P);
  dt = DELAY_NOM_PS + d;

  sSingle += t1 - t0; 
  sMeasure += t2 - t1; 
  nT++;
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

  // --- BEDIENBARER ROHDATEN-ABRUF NUR BEI EVENT ---
  if (blockEvent && t2 - lastRawEv >= RAW_EVENT_MIN_S * 1000) {
    lastRawEv = t2;
    var tFetch0 = Date.now();
    var x1 = Scope.Channel1.data;
    var x2 = Scope.Channel2.data;
    sFetch += Date.now() - tFetch0;

    if (x1 && x2 && x1.length >= NS && x2.length >= NS) {
      buf.ev += "#RAW utc=" + new Date(t2).toISOString() + " reason=event" +
                " dt_ps=" + dt.toFixed(2) + " n=" + NS + " unit=0.1mV\n" + 
                packInts(x1) + "\n" + packInts(x2) + "\n";
    }
  }

  // --- Cluster sammeln ---
  if (ph.length == 0) tc0 = t2;
  ph.push(dt);

  if (ph.length == CLUSTER) {
    var tau0 = (t2 - tc0) / 1000 / (CLUSTER - 1);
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

    // Phasen-Cluster Event / Periodisch sichern
    var cwhy = "";
    if (cluEvent && t2 - lastCluEv >= CLU_EVENT_MIN_S * 1000) { cwhy = "event"; lastCluEv = t2; }
    else if (t2 - lastCluT >= CLU_PERIODIC_S * 1000) { cwhy = "periodic"; }
    if (cwhy != "") {
      lastCluT = t2;
      var pa = new Array(CLUSTER);
      for (var i = 0; i < CLUSTER; i++) pa[i] = ph[i].toFixed(1);
      buf.ev += "#CLUSTER utc=" + new Date(tc0).toISOString() + " reason=" + cwhy +
                " tau0_s=" + tau0.toFixed(6) + " n=" + CLUSTER + " unit=ps\n" + pa.join(" ") + "\n";
    }

    var elapsedSec = (t2 - tStart) / 1000;
    new File(BASE_DIR + "status.log").appendLine(
      new Date(t2).toISOString() + "  mean=" + st.mean.toFixed(1) + " ps  span=" +
      (st.max - st.min).toFixed(1) + " ps  tau0_ms=" + (tau0 * 1000).toFixed(2) + " rate_Hz=" +
      (nBlocks / elapsedSec).toFixed(1) + " single=" + (sSingle/nT).toFixed(1) + 
      " measure=" + (sMeasure/nT).toFixed(1) + " fetch_ev=" + (sFetch/nT).toFixed(1) + " ms");
    
    sSingle = sMeasure = sFetch = nT = 0;
    nBlocks = 0; tStart = t2;
    ph = []; blkEv = 0;
  }

  // --- RAM-Puffer prüfen ---
  if (buf.stat.length >= RAM_MAX) flush("stat", t2);
  if (buf.ev.length >= RAM_MAX) flush("ev", t2);
  if (t2 - lastFlush >= FLUSH_S * 1000) flushAll(t2);
}
```

### Vorteile dieses Ansatzes:
* **Massive Beschleunigung:** Da `Scope.Channel1.data` (das zeitaufwändige Lesen von 12.000 Rohsamples) im Regelfall **übersprungen** wird, steigt die Durchsatzrate auf die anvisierten **75+ Messungen/s**.
* **Intelligentes Event-Logging:** Sobald ein statistischer Ausreißer (Block-Event) detektiert wird, greift das Skript gezielt auf die Rohdaten zu und schreibt sie in die Event-Datei.
* **Kompatibilität:** Die Cluster-Struktur, die Allan-Abweichungen ($\text{ADEV}$) und die Dateiorganisation bleiben exakt im gewohnten Format erhalten.

═══════════════════════════════════════════════════════════════
  Ende der Konversation
═══════════════════════════════════════════════════════════════
