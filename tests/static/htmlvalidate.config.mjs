// Konfiguration für html-validate. Grundlage: die empfohlenen Regeln.
// Jede Abweichung ist begründet; nichts wird nur abgeschaltet, damit der Test grün wird.
export default {
  extends: ['html-validate:recommended'],
  rules: {
    // Telefonnummern brechen laut REGELN.md (D) über die Klasse `tel` nicht um
    // (`.tel{white-space:nowrap}` in style.css). html-validate erkennt die Klasse nur,
    // wenn sie direkt am <a> steht, nicht an einem <span> darin. Deshalb prüft
    // tests/static/regeln.test.mjs ("Telefonnummern mit class=tel") diese Regel selbst.
    'tel-non-breaking': 'off',
  },
};
