# Lägg till ett referensprojekt

Alla projekttexter finns i `projekt.json` i den här mappen. De synliga sidorna är vanlig HTML och behöver ingen server eller databas.

1. Lägg företagets bilder i `assets/`, helst som WebP. Behåll hela motivet. En större bild på ungefär 1600 pixlars bredd och en mindre variant med `-800` i filnamnet ger snabbare mobilvisning.
2. Lägg bildens bredd och höjd i `bildstorlekar.json`, till exempel `"ny-altan": [1600, 1200]`.
3. Kopiera ett befintligt projekt i `projekt.json`. Ge det ett unikt `slug`, exempelvis `altan-kungalv`, och fyll i rubrik, plats, beskrivning, Majeks insats och bildnamn utan filändelse. Kategorien är `interior`, `ute` eller `bygg`.
4. Kör från webbplatsens huvudmapp: `python3 redigering/uppdatera-projekt.py`.
5. Öppna sidan och kontrollera bilder och text. Ladda sedan upp ändrade HTML-filer, sitemap.xml och bilderna till GitHub. Skriptet skapar projektsidan och uppdaterar översikten automatiskt. De fyra första projekten visas på startsidan.

Texten om Majeks arbete ska beskriva det verkliga uppdraget. Ange inte ansvar för till exempel el, VVS eller våtrumsbehörighet utan företagets bekräftelse. Bilder som hör till olika uppdrag ska ligga i separata projekt.

Ändrar du en redan publicerad adress? Behåll den gamla sidan eller ordna en permanent omdirigering. Att radera en sida tar även bort gamla länkar till den.

`projektmall.html` används bara av redigeringsskriptet. Ändra gemensam sidfot/meny i mallen om den ska följa med nästa gång projekten byggs.
