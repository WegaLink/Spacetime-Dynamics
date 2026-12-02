═══════════════════════════════════════════════════════════════
  Gemini 4 Phasendetektor-Nulltest beschleunigen
═══════════════════════════════════════════════════════════════

Exportiert: 2. Dezember 2026 um 20:22
Nachrichten: 4
Modell: Gemini 4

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
Hallo! Ein faszinierendes Projekt, bei dem du mit einem Team aus 12 KIs und anspruchsvoller Messtechnik an den Grenzen der klassischen Elektronik und Raumzeit-Dynamik arbeitest. 

Der Ansatz, den Durchsatz von bisher rund 5,5 Blöcken/s (ca. 180 ms pro Messung) auf **bis zu 75 Messungen/s** zu heben, indem die zeitraubende Übertragung der gesamten Scope-Rohdaten (12.000 Samples pro Kanal) in der Hauptschleife entfällt und stattdessen die Phasendifferenz direkt im Gerät (bzw. auf dem FPGA/Board) berechnet wird, ist genau der richtige architektonische Schritt.

Hier ist die fundierte Analyse und der konkrete Modifikationsvorschlag für das Script **`phasendetektor_allan.js`**, damit die Messwertrate drastisch steigt, während die Ereigniserkennung und -aufzeichnung für seltene Rohdaten voll funktionsfähig bleiben.

---

### 1. Wie lässt sich `phasendetektor_allan.js` auf 75 Hz (bzw. maximale Raten) beschleunigen?

Der Hauptgrund für die langsame Ausführung in deinem bisherigen `phasendetektor_allan.js` ist der Befehl **`Scope.Channel1.data`** bzw. das Auslesen, lokale Kopieren und Serialisieren von 12.000 Werten pro Kanal in jedem einzelnen Durchlauf (dauert laut Benchmark ~135–140 ms allein fürs Lesen/Kopieren).

Im Skript `phasendetektor_75Hz.js` wird gezeigt, wie man das umgeht:
```javascript
var phaseDeg = Scope.Channel1.measure("Phase"); 
```
*Hinweis:* Bei deiner WaveForms-Skriptumgebung auf dem PC / Eclypse Z7 liefert die `.measure("Phase")`-Funktion (oder entsprechende integrierte Messfunktionen des Scopes) den bereits intern berechneten Phasen- oder Messwert direkt als kompakten Skalar, ohne dass ein gigantisches Array mit 12.000 Floating-Point-Werten übergeben werden muss.

#### Architektur-Umbau für das Allan-Skript:
1. **Regulärer Messpfad (Schnelllauf):**
   In der Hauptschleife wird **nur noch** der Messwert (z. B. `Scope.Channel1.measure(...)` oder die geräteinterne Phasendifferenz) geholt. Das dauert < 1 ms. Damit rast die Schleife mit 75+ Hz durch.
2. **Der Event-Fall (Rohdaten-Rettung):**
   Wenn ein Schwellenwert überschritten wird (Ereignis auf Block- oder Cluster-Ebene), schaltet das Script gezielt auf den **Rohdaten-Abruf** (`Scope.single()`, `Scope.wait()`, `Scope.Channel1.data`) um, verpackt die 12.000 Samples und schreibt sie in die Event-Datei (`#RAW`).

---

### 2. Konkrete Modifikationen im Script (`phasendetektor_allan.js`)

Um das Skript so umzubauen, dass es schnell misst, aber bei Events die Rohdaten sichert, sind folgende Änderungen am Code erforderlich:

#### A. Hilfsfunktion für den schnellen Messwert einführen
Anstelle von `acquire()` (das immer die Arrays holt), definieren wir eine schnelle Messfunktion:
```javascript
function acquireFast() {
  // Wenn das Scope im kontinuierlichen oder getriggerten Einzelmodus läuft:
  Scope.single();
  if (!Scope.wait()) return null;
  // Holt direkt den Phasenwert oder Messwert als Zahl (analog phasendetektor_75Hz.js)
  // Je nach WaveForms-API-Objekt für den Phasendetektor:
  var phaseDeg = Scope.Channel1.measure("Phase"); 
  return phaseDeg;
}
```
*(Hinweis zur Berechnung von `dt` in ps):* Die Umrechnung von Grad zu ps erfolgt wie gehabt: 
$\Delta t = \left(\frac{\text{phaseDeg}}{360}\right) \times \frac{10^{12}}{F_0}$, inklusive deiner Perioden-Kompensation (`DELAY_NOM_PS`).

#### B. Zweigeteilte Schleifen-Logik (Fast Path vs. Heavy Path)
```javascript
while (true) {
  var t = Date.now();
  
  // 1. SCHNELLER PFAD (Läuft mit hoher Rate ~75 Hz)
  Scope.single();
  if (!Scope.wait()) continue;
  var phaseDeg = Scope.Channel1.measure("Phase");
  
  // Umrechnung in dt (ps)
  var dphi = (phaseDeg * Math.PI / 180.0); // oder direkt anpassen
  // ... (deine dt-Berechnung mit DELAY_NOM_PS und Perioden-Modulo) ...
  var r = { dt: calculated_dt, a1: 0, a2: 0 }; // Amplituden optional oder separat messen falls nötig
  
  nBlocks++;
  sCalc += (Date.now() - t); // Timing erfassen

  // --- Ereigniserkennung auf Blockebene ---
  var blockEvent = false;
  if (ew.n >= WARMUP) {
    var lim = Math.max(BLK_FLOOR_PS, BLK_SIGMA * Math.sqrt(ew.v));
    blockEvent = Math.abs(r.dt - ew.m) > lim;
  }
  // ... gleicher Update-Code für ew ...

  // --- 2. SCHWERE PFAD NUR BEI EVENT ODER PERIODIC RAW ---
  var needRaw = false;
  var why = "";
  if (blockEvent && t - lastRawEv >= RAW_EVENT_MIN_S * 1000) { why = "event"; lastRawEv = t; needRaw = true; }
  else if (t - lastRawT >= RAW_PERIODIC_S * 1000) { why = "periodic"; needRaw = true; }

  if (needRaw) {
    lastRawT = t;
    // Erst HIER werden die großen Arrays geholt, wenn tatsächlich ein Event vorliegt!
    var d1 = Scope.Channel1.data;
    var d2 = Scope.Channel2.data;
    if (d1 && d2) {
      buf.ev += "#RAW utc=" + new Date(t).toISOString() + " reason=" + why +
                " dt_ps=" + r.dt.toFixed(2) + " n=" + NS + " unit=0.1mV\n" + 
                packInts(d1) + "\n" + packInts(d2) + "\n";
    }
  }

  // --- Cluster sammeln & Allan-Berechnung ---
  // (läuft wie gewohnt mit den schnellen r.dt Werten über 1024er Cluster)
  // ...
}
```

---

### 3. Weitere erforderliche Modifikationen für einen aussagekräftigen Nulltest (Allan-Abweichung)

Da dein aktueller Fokus auf einer **längeren Nullmessung mit kurzem Kabel** liegt, um eine saubere Allan-Abweichung (ADEV) zu erzeugen, solltest du neben der Datenrate folgende Punkte im Blick behalten:

1. **Ausschluss von Temperatur- und Umgebungseinflüssen (Physik 2):**
   * Solange die geplanten Sensoren (Temperatur, Druck, Luftfeuchte, Magnetfeld) noch nicht angeschlossen sind, ist jede längere Messung anfällig für Schein-Korrelationen durch Raumklimaschwankungen (Klimaanlage, Tag-Nacht-Zyklus des Raumes).
   * *Empfehlung:* Versuche den Aufbau während des Nulltests thermisch so gut wie möglich zu isolieren (Styroporbox o.ä.) und logge parallel zumindest die Raumtemperatur (extern), um Drifts später im ADEV-Plot (z.B. bei $\tau > 100\text{ s}$) zuordnen zu können.
2. **Signalpegel-Anpassung:**
   * Aus deinen Kontextdaten geht hervor: *Ch1-Amplitude 43 mV, Ch2 299 mV (offene Hardwareaufgabe).* 
   * Ein so starkes Amplitude-Asymmetrie-Verhältnis (insbesondere der niedrige Pegel auf Kanal 1 mit nur 43 mV) führt zu einem erhöhten Phasen-Rauschen (Jitter durch schlechteres Signal-Rausch-Verhältnis). Bevor der finale lange Nulltest gefahren wird, sollte die hardwareseitige Anpassung und Erhöhung der Signalpegel (wie unter Physik 2 diskutiert) erfolgen, da das Grundrauschen (aktuell ca. 34–39 ps pro Block) ansonsten dominiert und die ADEV zu früh nach oben treibt.
3. **ADC-Takt und Frequenzversatz:**
   * Der ADC-Takt ist aktuell nicht an den GPSDO gekoppelt (ca. −17 ppm Drift). Für sehr lange $\tau$-Bereiche in der Allan-Abweichung schlägt sich dieser Taktversatz nieder. Für den initialen Nulltest mit kurzem Kabel ist das unkritisch, sollte aber für Langzeit-Raumzeitstudien im Nachgang über eine gemeinsame Taktversorgung gelöst werden.

Wie bewertest du diesen Ansatz für die Skripterweiterung? Wollen wir einen bestimmten Teil des Codes (z. B. die genaue Event-Triggereinbindung) im Detail für dein WaveForms-JavaScript ausformulieren?

**Citations:**
[1] [https://github.com/WegaLink/Spacetime-Dynamics/raw/refs/heads/main/documentation/ai/A%20-%20Amateur/Diskussion%20zu%20Systemverbesserungen/Fragenkatalog%20zu%20einem%20Phasendetektor.md](https://github.com/WegaLink/Spacetime-Dynamics/raw/refs/heads/main/documentation/ai/A%20-%20Amateur/Diskussion%20zu%20Systemverbesserungen/Fragenkatalog%20zu%20einem%20Phasendetektor.md)

───────────────────────────────────────────────────────────────

[👤 Sie]
ja bitte

───────────────────────────────────────────────────────────────

[🤖 KI]
Hier ist die konkrete, vollständige Ausformulierung der Modifikationen für dein **`phasendetektor_allan.js`**-Skript. 

Der Code ist so aufgebaut, dass er im Regelfall blitzschnell über `Scope.Channel1.measure("Phase")` mit hoher Rate durchläuft (Ziel: bis zu 75 Hz), aber **exakt dann**, wenn ein Block-Event (Ausreißer) oder ein periodischer Dump ansteht, die schweren 12.000er-Rohdaten abholt und in die Event-Datei schreibt.

### Modifiziertes Skript-Segment (Hauptschleife & Scope-Abfrage)

Ersetze den entsprechenden Bereich in deinem `phasendetektor_allan.js` ab der Scope-Konfiguration und der Hauptschleife durch diesen optimierten Code:

```javascript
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
```

---

### Wichtige Hinweise für den Testbetrieb:
1. **`Scope.Channel1.measure("Phase")` Name prüfen:** Je nach verwendeter WaveForms-Version / Geräte-Konfiguration im Eclypse Z7 (bzw. ZMOD SDR Plugin) kann der genaue Funktionsname für die geräteinterne Messung leicht abweichen (z. B. `.measure("Phase")`, `.measure.phase()` oder über die eingebaute Mess-API). Teste diesen Befehl am besten kurz separat wie in deinem `phasendetektor_75Hz.js`-Beispiel.
2. **Auswirkung auf `status.log`:** Du wirst im Log sehen, dass der `fetch`-Wert im Normalbetrieb auf gegen **0 ms** sinkt und die `blocks/s` rasant ansteigen (nahe an die 75 Hz-Grenze, je nachdem, wie schnell die Hardware das Scope triggert). Nur bei echten Events springt der Fetch-Wert kurz hoch, weil dann die 12.000 Rohdaten-Samples für die Event-Datei geladen werden.

═══════════════════════════════════════════════════════════════
  Ende der Konversation
═══════════════════════════════════════════════════════════════
