// Im Script-Tab (oder Logging-Script):
var phasenWerte = [];
var zeitStempel = [];
var f0 = 10e6; // 10 MHz

// Scope für maximale Geschwindigkeit vorbereiten (UI-Updates minimieren)
Scope.single();
Scope.wait();

var tStart = Date.now();
var messDauerMs = 10000; // z.B. 10 Sekunden messen

while ((Date.now() - tStart) < messDauerMs) {
    Scope.single();
    if (!Scope.wait()) break;
    
    // Holt den fertigen C++-Mittelwert über alle 12.000 Samples (< 0.5 ms!)
    var phaseDeg = Scope.Channel1.measure("Phase"); 
    var tNow = (Date.now() - tStart) / 1000.0;
    
    // Umrechnung Grad -> Zeitfehler x(t) in Sekunden für ADEV
    var timeErrorSec = (phaseDeg / 360.0) / f0;
    
    phasenWerte.push(timeErrorSec);
    zeitStempel.push(tNow);
}

// Nach der Messung in einem Rutsch auf Festplatte schreiben (extrem schnell)
var output = "Zeit_s,Phase_Error_s\n";
for (var i = 0; i < phasenWerte.length; i++) {
    output += zeitStempel[i] + "," + phasenWerte[i] + "\n";
}
FileWrite("C:/_FTLightTest/gpsdo_10mhz_phase.csv", output);