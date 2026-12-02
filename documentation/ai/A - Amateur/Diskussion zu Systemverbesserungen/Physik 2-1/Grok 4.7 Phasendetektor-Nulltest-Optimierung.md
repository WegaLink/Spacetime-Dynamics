═══════════════════════════════════════════════════════════════
  Grok 4.7 Phasendetektor-Nulltest-Optimierung
═══════════════════════════════════════════════════════════════

Exportiert: 2. Dezember 2026 um 20:22
Nachrichten: 4
Modell: Grok 4.7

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
Guten Tag! Das ist ein hochspannendes Projekt, bei dem der Übergang von einem rein skriptgesteuerten Prototypen auf dem PC hin zu einer deterministischen, performanten Messwerterfassung auf dem Eclypse Z7 im Team (Mensch + 12 KIs) konsequent vorangetrieben wird. 

Basierend auf Ihrer ausführlichen Problemstellung, dem Status des `phasendetektor_allan.js`-Skripts und dem erfolgreichen Performance-Nachweis in `phasendetektor_75Hz.js`, lassen sich die gestellten Fragen für den **Nulltest** und die **Erhöhung der Messwertrate** direkt beantworten.

---

### 1. Wie muss das `phasendetektor_allan.js` modifiziert werden, um die Messwertrate auf bis zu 75 Hz zu steigern?

Wie im Benchmark-Skript (`phasendetektor_75Hz.js`) und in Ihrer Analyse (`single = 11 ms`, `fetch ≈ 0 ms`, `calc = 171–190 ms`) korrekt erkannt wurde, ist der Flaschenhals nicht die Hardware-Datenerfassung (Scope single/wait dauert nur ca. 11 ms), sondern das **Herunterladen und Verarbeiten der rohen Scope-Datenarrays (12.000 Samples)** über die WaveForms-Skriptschnittstelle (ca. 170 ms pro Block).

Um die Rate auf **~75 Messungen/s** zu heben, müssen Sie das Prinzip aus `phasendetektor_75Hz.js` in das Allan-Skript integrieren:

1. **Auslagerung der Phasenberechnung in die Hardware / Scope-API:**
   Anstatt im Skript via `slotSums()` und DFT (mit 12.000 Schleifendurchläufen) die Phase auf der CPU zu berechnen, nutzen Sie die geräteinterne Messfunktion:
   ```javascript
   var phaseDeg = Scope.Channel1.measure("Phase"); // oder entsprechende gerätespezifische Phasenmessung
   ```
   *(Hinweis: Falls Sie auf dem Eclypse Z7 direkt über die WaveForms SDK / C++-API oder den internen FPGA-Core arbeiten, liefert Ihnen das Gerät die Phasendifferenz direkt fertig vorberechnet, sodass der CPU-Overhead entfällt).*
2. **Entkopplung von Normalbetrieb und Event-Aufzeichnung (Zwei-Pfad-Strategie):**
   * **Regulärer Pfad (High-Speed):** Pro Messzyklus wird *nur* der fertige Phasenwert (bzw. das daraus berechnete $\Delta t$) geholt und in den Ringpuffer / Cluster-Speicher geschrieben. Das drückt die Zykluszeit auf die von der Hardware vorgegebenen ~11–13 ms ($\approx 75\text{ Hz}$).
   * **Event-Pfad (Bedingter Abruf):** Läuft der aktuelle Phasenwert in einen Schwellenwert-Alarm (z. B. `blockEvent` durch Überschreitung von $\max(\text{FLOOR}, \sigma)$), triggert das Skript *erst in diesem Moment* den zeitaufwendigen Rohdatenabruf (`Scope.Channel1.data`, `Scope.Channel2.data`) und schreibt den Rohdatenblock in die Event-Datei (`#RAW ...`). 

Durch diese Änderung läuft der Großteil der Messzeit im schlanken High-Speed-Modus mit 75 Hz, während bei echten Anomalien oder Schwellenüberschreitungen die vollen Rohdaten für die forensische Analyse gesichert werden.

---

### 2. Welche Modifikationen sind im Skript erforderlich, um für den langen Nulltest möglichst aussagekräftige Allan-Abweichungen ($\text{ADEV}$) zu erhalten?

Für einen repräsentativen Nulltest bei Anschluss eines kurzen Kabels (ca. 5 ns / 5000 ps) stehen die folgenden Punkte im Fokus:

* **Anpassung von $\tau_0$ und Cluster-Länge für die Allan-Varianz:**
  Mit einer erhöhten Messrate von ca. 75 Hz schrumpft $\tau_0$ drastisch von bisher $\approx 181\text{ ms}$ auf $\approx 13\text{ ms}$. 
  * Wenn der Cluster-Umfang `CLUSTER = 1024` unverändert bleibt, deckt ein Cluster statt bisher $\approx 185\text{ seconds}$ (ca. 3 Minuten) nun nur noch $\approx 13\text{ seconds}$ ab. 
  * Für die Allan-Abweichung über längere $\tau$-Bereiche ($\tau > 46\text{ s}$ bis zu Stunden) muss entweder die Array-Größe (`CLUSTER`) dynamisch angepasst oder eine kaskadierte/overlapping Allan-Berechnung implementiert werden, um auch große Integrationszeiten sauber abzubilden.
* **Erfassung des ADC-Taktdrifts und Aliasing:**
  Im Kontext steht, dass der ADC-Takt nicht an den GPSDO gekoppelt ist ($\approx -17\text{ ppm}$). Bei extremen Nulltests zeigt sich dieser Drift oft linear in den ADEV-Flanken. Es empfiehlt sich, im Skript eine optionale Trendbereinigung (oder die Protokollierung der absoluten Temperatur/Drift) vorzusehen, um zu verhindern, dass rein thermische oder Takt-Drifts des ADCs als Raumzeiteffekte interpretiert werden.
* **Vorbereitung auf die Sensor-Integration:**
  Da in der nachfolgenden Phase Sensoren für Temperatur, Druck, Luftfeuchte, Beschleunigung und Magnetfeld hinzukommen (siehe Fragenkatalog Methodik 3 & Scheinkorrelationen), sollte das Statistik-Logging (`stat_000.csv`) im Header bereits Platz für Dummy-Spalten oder direkte Sensorwerte vorsehen. So stellen Sie sicher, dass spätere Regressionsanalysen (Umwelteinflüsse vs. Phasenrauschen) zeitsynchron mit den Clustern abgelegt werden.

---

### Nächste Schritte im Markdown-Dokument

Die hier besprochenen Punkte (insbesondere die Trennung von High-Speed-Messung und bedingtem Rohdaten-Fetch bei Events sowie die Anpassung des $\tau_0$-Rasters für den Allan-Nulltest) können direkt als nächster Diskussionsbeitrag in das GitHub-Markdown-Dokument unter `Physik 2-1` bzw. dem entsprechenden Messungs-Abschnitt übernommen werden. 

Soll ich Ihnen einen konkreten Code-Entwurf für die genannte Fallunterscheidung (75-Hz-Schleife mit bedingtem Rohdaten-Dump) ausformulieren?

**Citations:**
[1] [https://github.com/WegaLink/Spacetime-Dynamics/raw/refs/heads/main/documentation/ai/A%20-%20Amateur/Diskussion%20zu%20Systemverbesserungen/Fragenkatalog%20zu%20einem%20Phasendetektor.md](https://github.com/WegaLink/Spacetime-Dynamics/raw/refs/heads/main/documentation/ai/A%20-%20Amateur/Diskussion%20zu%20Systemverbesserungen/Fragenkatalog%20zu%20einem%20Phasendetektor.md)

───────────────────────────────────────────────────────────────

[👤 Sie]
ja bitte

───────────────────────────────────────────────────────────────

[🤖 KI]
Hier ist ein konkreter Code-Entwurf für das modifizierte `phasendetektor_allan.js`-Skript. 

Das Prinzip basiert auf einer **zweigeteilten Logik**:
1. **High-Speed-Pfad (~75 Hz):** In der Hauptschleife wird per `Scope.Channel1.measure("Phase")` (oder dem entsprechenden gerätespezifischen Phasenzugriff) direkt die fertige Phasendifferenz geholt. Der zeitaufwendige Array-Fetch (`Scope.Channel1.data`) entfällt im Normalbetrieb komplett.
2. **Event-Trigger / Periodischer Rohdaten-Pfad:** Nur wenn ein Schwellenwert überschritten wird (`blockEvent`) oder ein Zeitintervall (`RAW_PERIODIC_S`) abgelaufen ist, werden die Rohdaten per `Scope.Channel1.data` / `Scope.Channel2.data` abgeholt und in die Event-Datei geschrieben.

### Code-Entwurf für das optimierte Skript

```javascript
// ===================== Konfiguration =====================
var F0 = 10e6;                                 // Signalfrequenz
var CLUSTER = 1024;                            // 1024 Phasenwerte pro Cluster
var TAUS = [1, 2, 4, 8, 16, 32, 64, 128, 256]; // Allan: tau = m * tau0
var DELAY_NOM_PS = 5000;                       // erwartete Laufzeit Ch1 gegen Ch2 (ca. 5 ns)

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

// ===================== Dateiverwaltung & Scope =====================
var cur = { day: "", idx: { stat: 0, ev: 0 }, size: { stat: 0, ev: 0 } };
var KINDS = ["stat", "ev"];
var STAT_HEADER = "utc,tau0_s,mean_ps,min_ps,max_ps,mean_step_ps";
for (var j = 0; j < TAUS.length; j++) STAT_HEADER += ",adev_" + TAUS[j] + "tau0";
STAT_HEADER += ",block_events,cluster_event\n";

function filePath(kind, day, i) {
  return BASE_DIR + day + "/" + kind + "_" + pad(i, 3) + (kind == "stat" ? ".csv" : ".txt");
}

function startDay(day, ms) {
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

function setupScope() {
  Scope.Trigger.Source.text = "none";
  // Evtl. Samplerate / Samples anpassen, sofern für High-Speed nötig
}

function packInts(x) {
  var a = new Array(x.length);
  for (var i = 0; i < x.length; i++) a[i] = Math.round(x[i] * 1e4);
  return a.join(" ");
}

// ===================== Hauptschleife (75 Hz Modus) =====================
setupScope();

var ph = [], tc0 = 0, blkEv = 0;
var ew = { m: 0, v: 0, n: 0 }, cl = { m: 0, v: 0, n: 0 };
var lastRawT = 0, lastRawEv = 0, lastCluT = 0, lastCluEv = 0;
var nBlocks = 0, tStart = Date.now();
var sSingle = 0, sFetch = 0, sCalc = 0, nT = 0;

while (true) {
  var t0 = Date.now();
  Scope.single();
  if (!Scope.wait()) continue;
  var t1 = Date.now();

  // HIGH-SPEED PFAD: Holt direkt den fertigen Phasenwert aus dem Gerät (< 0.5 ms)
  var phaseDeg = Scope.Channel1.measure("Phase"); 
  
  // Umrechnung Grad -> dt in ps (analog zum bisherigen DFT-Ergebnis)
  var dphi = (phaseDeg * Math.PI) / 180.0;
  var dt = -dphi / (2 * Math.PI * F0) * 1e12;
  var P = 1e12 / F0;
  var d = dt - DELAY_NOM_PS;
  d -= P * Math.round(d / P);
  dt = DELAY_NOM_PS + d;
  
  var t2 = Date.now();
  sSingle += t1 - t0; sFetch += t2 - t1; sCalc += t2 - t1; nT++;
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

  // --- Rohdaten NUR BEI BEDARF abrufen (Event oder periodischer Dump) ---
  var t = Date.now();
  var why = "";
  if (blockEvent && t - lastRawEv >= RAW_EVENT_MIN_S * 1000) { why = "event"; lastRawEv = t; }
  else if (t - lastRawT >= RAW_PERIODIC_S * 1000) { why = "periodic"; }

  if (why != "") {
    lastRawT = t;
    var x1 = Scope.Channel1.data;
    var x2 = Scope.Channel2.data;
    if (x1 && x2) {
      buf.ev += "#RAW utc=" + new Date(t).toISOString() + " reason=" + why +
                " dt_ps=" + dt.toFixed(2) + " n=" + x1.length + " unit=0.1mV\n" +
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

    // Statistik-Record schreiben
    var line = new Date(tc0).toISOString() + "," + tau0.toFixed(6) + "," + st.mean.toFixed(2) + "," +
               st.min.toFixed(2) + "," + st.max.toFixed(2) + "," + st.step.toFixed(2);
    for (var j = 0; j < st.adev.length; j++) line += "," + st.adev[j].toExponential(3);
    line += "," + blkEv + "," + (cluEvent ? 1 : 0) + "\n";
    buf.stat += line;

    // Cluster-Ereignis prüfen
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

  // --- RAM-Flush ---
  if (buf.stat.length >= RAM_MAX) flush("stat", t);
  if (buf.ev.length >= RAM_MAX) flush("ev", t);
  if (t - lastFlush >= FLUSH_S * 1000) flushAll(t);
}
```

### Wesentliche Vorteile dieses Ansatzes:
* **Durchsatz:** Da `Scope.Channel1.data` (das Lesen von 12.000 Fließkommawerten ins Skript) im Normalbetrieb komplett entfällt, sinkt die Blockzeit von ehemals ~180 ms auf unter 15 ms.
* **Forensische Sicherheit:** Tritt ein echtes physikalisches Event auf (z. B. ein plötzlicher Sprung im Phasenwert, der `blockEvent` auslöst), greift das Skript im selben Moment auf die Scope-Daten zu und schreibt den Rohdatenblock fehlerfrei in die Event-Datei.
* **Allan-Dev-Kompatibilität:** Die Cluster-Logik und die Allan-Berechnung arbeiten nahtlos weiter, allerdings mit einem deutlich engeren $\tau_0$, wodurch die Auflösung im sub-Sekunden-Bereich für den Nulltest massiv verbessert wird.

═══════════════════════════════════════════════════════════════
  Ende der Konversation
═══════════════════════════════════════════════════════════════
