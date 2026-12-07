/*
  tokens.css: NUR Werte. Hier stehen alle Farben, Schriften, Radien, Schatten und Abstände.
  style.css benutzt sie nur über var(--...) und enthält keine #hex-Farben.
  Neue Website = nur diese Datei anpassen.
*/
:root{
/* Farben (6 Gruppen, je hell/dunkel) */
--haupt:#0a2d5c; --haupt-1:#0b3670; --haupt-mid:#0c3d7e; --haupt-2:#0c4a9a; --haupt-3:#1f70c8; --haupt-dunkel:#071f40;
--haupt-hell:#e8f1fb; --haupt-hell-2:#f1f6fc; --haupt-pastell:#e3f0fc; --haupt-linie:#a9d2f5; --haupt-zeile:#c4dcf2;
--akzent:#d4a84a; --akzent-hell:#f2cf7a; --akzent-hover:#e2b95a; --akzent-d:#7a5a10;
--aktion:#b34a25; --aktion-d:#963c1b;
--text:#1d2733; --text-2:#566170;
--auf-dunkel:#dbe8f8; --auf-dunkel-2:#c3d6ee; --auf-akzent:#201700;
--grund:#fbf7ef; --paper:#fffdf8; --sand:#f4e8d0; --linie:#e0d2b4;
--leiste:#cfe4f9; --leiste-linie:#8cc2ee;
--fokus:var(--haupt-2); --fokus-hell:var(--akzent-hell);
--markiert-bg:#fff1b8; --markiert-text:#4a3a00; --weiss:#fff;

/* Transparenzfarben (Name = Farbe + Deckkraft in Prozent) */
--blau-a11:rgba(12,74,154,.11);
--braun-a10:rgba(90,60,20,.1);
--gold-a00:rgba(212,168,74,0);
--gold-a14:rgba(212,168,74,.14);
--gold-a20:rgba(212,168,74,.2);
--gold-a26:rgba(212,168,74,.26);
--gold-a28:rgba(212,168,74,.28);
--haupt-a15:rgba(10,45,92,.15);
--haupt-a20:rgba(10,45,92,.2);
--haupt-a25:rgba(10,45,92,.25);
--hell-a45:rgba(232,241,251,.45);
--hell-a85:rgba(232,241,251,.85);
--nacht-a60:rgba(5,20,45,.6);
--nacht-a78:rgba(5,20,45,.78);
--nacht-a90:rgba(5,20,45,.9);
--nacht-a96:rgba(5,20,45,.96);
--sand-a15:rgba(243,231,201,.15);
--sand-a18:rgba(243,231,201,.18);
--sand-a35:rgba(243,231,201,.35);
--sand-a40:rgba(243,231,201,.4);
--sand-a50:rgba(243,231,201,.5);
--schwarz-a40:rgba(0,0,0,.4);
--terra-a10:rgba(196,86,47,.1);
--terra-a14:rgba(196,86,47,.14);
--terra-a35:rgba(196,86,47,.35);
--weiss-a08:rgba(255,255,255,.08);
--weiss-a10:rgba(255,255,255,.1);
--weiss-a12:rgba(255,255,255,.12);
--weiss-a14:rgba(255,255,255,.14);
--weiss-a16:rgba(255,255,255,.16);
--weiss-a18:rgba(255,255,255,.18);
--weiss-a25:rgba(255,255,255,.25);
--weiss-a30:rgba(255,255,255,.3);
--weiss-a35:rgba(255,255,255,.35);
--weiss-a40:rgba(255,255,255,.4);
--weiss-a50:rgba(255,255,255,.5);
--weiss-a55:rgba(255,255,255,.55);
--weiss-a75:rgba(255,255,255,.75);

/* Schriften (höchstens 2 Familien, beide lokal/System) */
--schrift-titel:Georgia,'Times New Roman',serif;
--schrift-text:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;

/* Ecken und Schatten (je zwei Stufen) */
--r-klein:8px; --r-gross:14px;
--schatten-flach:0 8px 24px rgba(10,45,92,.1);
--schatten-hoch:0 12px 30px rgba(10,45,92,.14);

/* Abstände (Raster) */
--a1:4px; --a2:8px; --a3:12px; --a4:16px; --a5:24px; --a6:32px; --a7:48px; --a8:64px;

/* Wird per JavaScript auf die echte Höhe gesetzt */
--hh:69px;

/* Dekor (Bilder als Daten, keine fremden Server) */
--branch:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 110'%3E%3Cpath d='M6 96C70 50 140 22 232 18' fill='none' stroke='%237d8f4e' s\
troke-width='3' stroke-linecap='round'/%3E%3Cg fill='%237d8f4e'%3E%3Cellipse cx='40' cy='78' rx='20' ry='7' transform='rotate(-38 40 78)'/%3E%3Cellipse cx='62' \
cy='52' rx='20' ry='7' transform='rotate(28 62 52)'/%3E%3Cellipse cx='94' cy='56' rx='20' ry='7' transform='rotate(-30 94 56)'/%3E%3Cellipse cx='118' cy='30' rx\
='20' ry='7' transform='rotate(30 118 30)'/%3E%3Cellipse cx='152' cy='34' rx='20' ry='7' transform='rotate(-26 152 34)'/%3E%3Cellipse cx='176' cy='12' rx='18' r\
y='6' transform='rotate(28 176 12)'/%3E%3C/g%3E%3Cg fill='%23241528'%3E%3Cellipse cx='84' cy='80' rx='10' ry='14' transform='rotate(-10 84 80)'/%3E%3Cellipse cx\
='140' cy='56' rx='10' ry='14' transform='rotate(-8 140 56)'/%3E%3C/g%3E%3C/svg%3E");
--leaves:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 140 140'%3E%3Cg fill='%235f6f35' fill-opacity='.09'%3E%3\
Cellipse cx='24' cy='26' rx='11' ry='4.5' transform='rotate(-35 24 26)'/%3E%3Cellipse cx='40' cy='14' rx='11' ry='4.5' transform='rotate(25 40 14)'/%3E%3Cellips\
e cx='96' cy='92' rx='11' ry='4.5' transform='rotate(40 96 92)'/%3E%3Cellipse cx='112' cy='108' rx='11' ry='4.5' transform='rotate(-30 112 108)'/%3E%3C/g%3E%3Cg\
 fill='%230a2d5c' fill-opacity='.08'%3E%3Ccircle cx='100' cy='24' r='2.4'/%3E%3Ccircle cx='28' cy='100' r='2.4'/%3E%3C/g%3E%3C/svg%3E");
--meander:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='16' viewBox='0 0 24 16'%3E%3Cpath d='M0 14H24M20 14V2H4V10H12V6' fill='none' stroke='%23ffffff' stroke-width='2'/%3E%3C/svg%3E");
}
