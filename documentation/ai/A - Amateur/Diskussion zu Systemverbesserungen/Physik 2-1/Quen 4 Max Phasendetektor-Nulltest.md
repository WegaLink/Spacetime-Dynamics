═══════════════════════════════════════════════════════════════
  Quen 4 Max Phasendetektor-Nulltest
═══════════════════════════════════════════════════════════════

Exportiert: 2. Dezember 2026 um 20:24
Nachrichten: 4
Modell: Qwen 4 Max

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
Hallo! Das ist ein faszinierendes Projekt – die Kombination aus hochpräziser Zeit- und Phasenmetrik (GPSDO, Allan-Abweichung im Sub-Pikosekunden-Bereich) und Raumzeit-Phasendetektor-Forschung zusammen mit 12 KIs und dir als menschlichem Projektleiter klingt nach geballter Innovationskraft.

Ich habe mir das Markdown-Dokument im GitHub-Repository, deine Erläuterungen sowie die angehängten Skripte (`phasendetektor_allan.js`, `phasendetektor_75Hz.js`) und die Logdateien (`status.log`, `stat_000.csv`) im Detail angesehen.

Hier sind die Antworten auf deine Fragen und konkrete Ansätze, wie das Skript für den geplanten, längeren Nulltest modifiziert werden muss:

---

### 1. Warum ist das aktuelle Skript limitiert? (Der Flaschenhals)
Aus dem Benchmark in `status.log` geht hervor:
* **Scope-Aufnahme (`single` + `wait`):** ~11,4 ms
* **Datenübernahme (`fetch` d1/d2):** ~0,1 ms
* **Phasenberechnung (`calc`):** **~170–190 ms**

Das Problem liegt nicht primär bei der Hardware-Akquisition, sondern daran, dass in `phasendetektor_allan.js` **alle 12.000 Rohsamples (120 MS/s × 100 µs)** über das JavaScript-Interface ausgelesen, in Arrays kopiert und per Software-Doppelschleife (`slotSums` / DFT) ausgewertet werden. Das frisst in JavaScript pro Block fast 180 ms.

### 2. Wie lässt sich die Messwertrate auf 75 Hz (oder mehr) erhöhen?
Wie in `phasendetektor_75Hz.js` gezeigt, besitzt DIGILENT WaveForms eine native Messfunktion direkt im Gerät:
`var phaseDeg = Scope.Channel1.measure("Phase");` bzw. eine entsprechende Phasen-/Zeitdifferenzmessung zwischen Kanal 1 und 2. Wenn das FPGA/Instrument den Phasenwert direkt berechnet, entfällt das zeitaufwendige Übertragen und Rechnen der 12.000 Rohsamples im Skript fast vollständig.

**Die Herausforderung mit den Events:**
Du hast völlig Recht: Wenn ein Ereignis auftritt (z. B. statistischer Ausreißer im Block oder Cluster), sollen weiterhin die **Rohdaten** (die 12.000 Samples beider Kanäle) auf das Speichermedium geschrieben werden.

**Die Lösungsarchitektur:**
Das Skript muss zweigleisig fahren (Fast-Path vs. Slow-Path/Event-Trigger):
1. **Normaler Messbetrieb (Fast-Path):** 
   Das Skript ruft in einer schnellen Schleife nur den kompakten Phasen- oder Zeitwert ab (wie in `75Hz.js`). Damit sinkt die Schleifenzeit auf unter 15 ms (entspricht >60–75 Messungen/s).
2. **Event-Erkennung & Rohdaten-Abruf (Slow-Path):**
   Laufend wird geprüft, ob der aktuelle Phasenwert die Schwellenwerte überschreitet (Gleitender Mittelwert & Varianz wie bisher). *Erst wenn ein `blockEvent` oder `cluEvent` getriggert wird und die Sperrzeit (`RAW_EVENT_MIN_S`) abgelaufen ist*, fordert das Skript im Bedarfsfall einen vollen Rohdatenblock (`Scope.single()` + `Scope.Channel1.data`) an und schreibt diesen in die Event-Datei (`buf.ev`).

---

### 3. Notwendige Modifikationen im `phasendetektor_allan.js`

Um das Skript auf hohe Datenraten umzubauen und gleichzeitig für den langen Nulltest fit zu machen, sind folgende Schritte erforderlich:

1. **Umstellung auf native Messung (oder optimierten FPGA-Abruf):**
   Nutze für die hochfrequente Schleife den nativen Messwertabruf (`Scope.Channel.measure(...)` oder eine entsprechende Zeitverzögerungsmessung zwischen Ch1 und Ch2, sofern von WaveForms unterstützt). Dadurch entfallen `slotSums` und die manuelle DFT im Regelfall.
2. **Lazy Fetching der Rohdaten:**
   Die zeitaufwendigen Zeilen `var d1 = Scope.Channel1.data, d2 = Scope.Channel2.data;` und `packInts()` werden **nur noch dann ausgeführt**, wenn `why != ""` (also ein echtes Event vorliegt). Im Normalbetrieb läuft die Schleife rasant durch.
3. **Anpassung von `tau0` in der Cluster-Statistik:**
   Da `tau0` durch die variable oder deutlich höhere Messrate (z. B. 75 Hz statt 5,5 Hz) nicht mehr starr ist, sollte `tau0` nicht geraten, sondern dynamisch aus dem tatsächlichen Zeitstempel-Abstand (`t - tc0`) berechnet werden (das macht dein Skript im Prinzip in Zeile 174 bereits sehr sauber mit `var tau0 = (t - tc0) / 1000 / (CLUSTER - 1);`).

---

### 4. Zusätzliche Empfehlungen für den langen Nulltest (Allan-Abweichung)

* **Kabel und thermische Stabilität:** 
  Für einen repräsentativen Nulltest mit kurzem Kabel ist thermische Stabilität entscheidend. Da Temperaturschwankungen, Luftdruck und Magnetfelder (die später über Sensoren erfasst werden) im Raumzeit-Bereich stark einwirken können, sollte der Test in einer möglichst ruhigen Umgebung laufen.
* **Auswertung der Allan-Abweichung (`adev`):**
  Die im CSV (`stat_000.csv`) bereits integrierten Overlapping-ADEV-Spalten (`adev_1tau0` bis `adev_256tau0`) sind exakt das richtige Werkzeug. Achte darauf, dass der Nulltest lang genug läuft, um den Bereich $\tau > 46\,\text{s}$ (wie in den offenen Fragen erwähnt) gut abzudecken – das erfordert bei 75 Hz Datenrate und Clustern von 1024 Werten sehr stabile, ununterbrochene Laufzeiten ohne I/O-Hänger (das Puffersystem mit `RAM_MAX` und `flush()` im Skript ist dafür bereits hervorragend ausgelegt).
* **Logging & Diagnose:**
  Behalte `status.log` im Auge. Die dort protokollierten Blöcke/s und Rechenzeiten zeigen sofort, ob der Umstieg auf den Fast-Path erfolgreich war und die Datenrate stabil auf dem gewünschten Niveau bleibt.

Soll ich für einen bestimmten Teil des Skripts (z. B. die Integration des Fast-Path-Abrufs mit bedingtem Rohdaten-Fetch) einen konkreten Code-Vorschlag ausarbeiten?

───────────────────────────────────────────────────────────────

[👤 Sie]
ja bitte

───────────────────────────────────────────────────────────────

[🤖 KI]
Hier ist der konkrete Entwurf für die Modifikation von `phasendetektor_allan.js`. 

Das modifizierte Skript trennt konsequent zwischen dem schnellen **Fast-Path** (nur Abruf des kompakten Phasen-/Zeitwerts über die Gerätemessung, was die Datenrate auf bis zu 75 Hz und mehr anhebt) und dem **Slow-Path** (aufwendiges Auslesen und Packen der 12.000 Rohsamples beider Kanäle **nur** dann, wenn ein echtes Event ausgelöst wird oder der periodische Dump ansteht).

### Wichtigste Änderungen im Code:
1. **`acquireFast()`:** Holt statt 24.000 Rohdatenpunkten nur noch den Messwert direkt aus dem Scope (angepasst an WaveForms JS-API mit `Scope.Channel1.measure("Phase")` bzw. der entsprechenden Zeitmessung).
2. **Bedingter Rohdaten-Fetch (`acquireRaw()`):** Die zeitlich teure Abfrage von `d1` und `d2` sowie `packInts()` findet im Hauptloop *nur noch statt*, wenn `why != ""` (also bei Event oder periodischem Rohdaten-Dump).
3. **Dynamisches `tau0`:** Da die Messrate drastisch steigt, passt sich `tau0` automatisch an den realen zeitlichen Abstand der 1024 Cluster-Werte an.

---

### Modifiziertes Skript (`phasendetektor_allan_fast.js`)

```javascript
// ===================== Konfiguration =====================
var FS = 120e6, F0 = 10e6, SPP = 12;           // Samplerate, Signalfrequenz, Samples/Periode
var PERIODS = 1000, NS = SPP * PERIODS;        // 12000 Samples pro Sample-Datenblock (nur für Events!)
var CLUSTER = 1024;                            // 1024 Phasenwerte pro Cluster
var TAUS = [1, 2, 4, 8, 16, 32, 64, 128, 256]; // Allan: tau = m * tau0
var DELAY_NOM_PS = 5000;                       // erwartete Laufzeit Ch1 gegen Ch2 (Nullmessung ca. 5 ns)
var VRANGE = 2.0;                              // Eingangsbereich in V

var BASE_DIR = "C:/_FTLightTest/JN58nc_Tuerkenfeld/EKD@JN58nc_Tuerkenfeld.PhaseDetektor_Eclipse_Z7/";
var RING_DAYS = 365;                           
var FILE_MAX = 16 * 1024 * 1024;               
var RAM_MAX = 1024 * 1024;                     
var FLUSH_S = 600;                             

var RAW_PERIODIC_S = 300, RAW_EVENT_MIN_S = 30;   
var CLU_PERIODIC_S = 300, CLU_EVENT_MIN_S = 30;   
var BLK_FLOOR_PS = 150, BLK_SIGMA = 6;            
var CLU_FLOOR_PS = 10, CLU_SIGMA = 5;             
var CLU_SPAN_MIN_PS = 300, CLU_SPAN_K = 12;       
var WARMUP = 512;                                 

// ===================== Adapter fuer Datei-API =====================
function fsExists(p) { return new File(p).exists(); }
function fsAppend(p, t) { new File(p).append(t); }   
function fsDelete(p) { return new File(p).deleteFile(); }
function fsSize(p) { return new File(p).getSize(); }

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

// ===================== Scope (Fast & Slow Paths) =====================
function setupScope() {
  Scope.Time.Rate.value = FS;
  Scope.Time.Samples.value = NS;
  Scope.Channel1.Range.value = VRANGE;  Scope.Channel1.Offset.value = 0;
  Scope.Channel2.Range.value = VRANGE;  Scope.Channel2.Offset.value = 0;
  Scope.Trigger.Source.text = "none";
}

var sSingle = 0, sFetch = 0, sCalc = 0, nT = 0;

// FAST-PATH: Holt nur den Phasen-/Zeitwert direkt aus dem Gerät (< 1 ms)
function acquireFast() {
  var t0 = Date.now();
  Scope.single();                       
  Scope.wait();
  var t1 = Date.now();
  
  // Nutzt geräteseitige Messung (analog phasendetektor_75Hz.js)
  var phaseDeg = Scope.Channel1.measure("Phase"); // Ggfls. anpassen an Ch1/Ch2 Messfunktion in WaveForms
  var t2 = Date.now();
  
  sSingle += t1 - t0; sCalc += t2 - t1; nT++;

  // Umrechnung Grad -> dt in ps (Bezug auf 10 MHz F0)
  var timeErrorSec = (phaseDeg / 360.0) / F0;
  var dt = timeErrorSec * 1e12;
  
  var d = dt - DELAY_NOM_PS;
  var P = 1e12 / F0;
  d -= P * Math.round(d / P);
  dt = DELAY_NOM_PS + d;

  // Amplitude grob abschätzen oder 0 setzen, falls nicht benötigt
  return { dt: dt, a1: 0, a2: 0 };
}

// SLOW-PATH: Holt die vollen 12.000 Rohsamples BEIDER Kanäle nur im Event-Fall
function acquireRawData() {
  var t0 = Date.now();
  var d1 = Scope.Channel1.data, d2 = Scope.Channel2.data;
  var t1 = Date.now();
  sFetch += t1 - t0;
  return [d1, d2];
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
var lastRawT = 0, lastRawEv = 0, lastCluT = 0, lastCluEv = 0;
var nBlocks = 0, tStart = Date.now();

while (true) {
  var t = Date.now();
  
  // 1. SCHNELL: Nur Phasenwert abrufen
  var r = acquireFast();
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

  // --- Sample-Datenblock sichern: NUR BEI EVENT oder PERIODIC ---
  var why = "";
  if (blockEvent && t - lastRawEv >= RAW_EVENT_MIN_S * 1000) { why = "event"; lastRawEv = t; }
  else if (t - lastRawT >= RAW_PERIODIC_S * 1000) { why = "periodic"; }
  
  if (why != "") {
    lastRawT = t;
    var xs = acquireRawData(), x1 = xs[0], x2 = xs[1];
    if (x1 && x2 && x1.length >= NS && x2.length >= NS) {
      buf.ev += "#RAW utc=" + new Date(t).toISOString() + " reason=" + why +
                " dt_ps=" + r.dt.toFixed(2) + " n=" + NS + " unit=0.1mV\n" + 
                packInts(x1) + "\n" + packInts(x2) + "\n";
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
      (nBlocks / ((t - tStart) / 1000)).toFixed(1) + " single=" + (sSingle/nT).toFixed(1) + " fetch=" + (sFetch/nT).toFixed(1) + " calc=" + (sCalc/nT).toFixed(1) + " ms");
    
    sSingle = sFetch = sCalc = nT = 0;
    ph = []; blkEv = 0;
  }

  // --- RAM-Block voll oder Zeitlimit ---
  if (buf.stat.length >= RAM_MAX) flush("stat", t);
  if (buf.ev.length >= RAM_MAX) flush("ev", t);
  if (t - lastFlush >= FLUSH_S * 1000) flushAll(t);
}
```

### Nächster Schritt für den Test:
1. Das Skript als `phasendetektor_allan_fast.js` im Eclypse Z7 / WaveForms Skript-Tab hinterlegen.
2. Einen kurzen Testlauf starten und `status.log` prüfen: Die gemessene Durchsatzrate sollte nun drastisch nach oben gehen (deutlich mehr als 5 Blocks/s, idealerweise in Richtung 50–75 Hz, abhängig von der Oszilloskop-Trigger-/Messkonfiguration im Gerät).
3. Danach steht dem langen Nulltest mit kurzem Kabel zur Bestimmung der Allan-Abweichung im Bereich $\tau > 46\,\text{s}$ nichts mehr im Weg!

═══════════════════════════════════════════════════════════════
  Ende der Konversation
═══════════════════════════════════════════════════════════════
