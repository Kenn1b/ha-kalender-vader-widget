# Kalender och väder – hemskärmswidget för Claude-appen

En Android-widget för hemskärmen som visar **dagens datum, vädret just nu och dagens händelser** från dina kalendrar i Home Assistant. Stilen är mörk marinblå med stålringar och isblått sken.

![Widgeten i bredt format](bilder/bred.png)

## Vad den visar

- **Datumring** med dagens datum
- **Vädret** från SMHI (eller annan `weather`-entitet), med symbol och temperatur. Tryck på temperaturen för att växla mellan °C och °F
- **Dagens händelser**: heldagar först (födelsedagar med gul present, helgdagar med silverflagga), sedan tidsbokade händelser som inte har passerat än
- Händelser som är klara försvinner, och vid midnatt byter widgeten till nästa dag. Står det "Inget mer idag" är dagen tom
- I större storlekar visas även morgondagens prognos

Widgeten anpassar sig efter storleken du ger den på hemskärmen. Låg och bred (t.ex. 5×1) lägger allt på en rad.

<img src="bilder/stor.png" width="360" alt="Widgeten i stort format">

## Krav

- **Claude-appen på Android** – det här är en Claude-widget, inte en vanlig Android-app eller ett HACS-kort
- **Home Assistant kopplat till Claude** via MCP, med verktygen `ha_config_get_calendar_events` och `ha_get_state` påslagna (de finns i community-projektet [ha-mcp](https://github.com/homeassistant-ai/ha-mcp))
- Kalendrar i Home Assistant, till exempel en CalDAV-/Proton-kalender, en födelsedagskalender och [Helgdagar i Sverige](https://www.home-assistant.io/integrations/holiday/)

## Installation

1. Öppna Claude-appen på telefonen och starta en ny chatt.
2. Klistra in innehållet i [`widget.js`](widget.js) och skriv till exempel:
   > Bygg en hemskärmswidget av den här koden. Mina kalendrar heter `calendar.x`, `calendar.y` och `calendar.z`, och väderentiteten är `weather.smhi_home`.
3. Tryck **Tillåt** och sedan **Lägg till på hemskärmen** på kortet som dyker upp.

## Inställningar

Överst i avsnittet `INSTÄLLNINGAR` i `widget.js`:

```js
const CALS = ["calendar.proton_kalender", "calendar.proton_kalender_fodelsedagar", "calendar.helgdagar_i_sverige"];
const SKY = "weather.smhi_home", TOMORROW = "input_text.vader_imorgon";
```

| Konstant | Vad |
|---|---|
| `CALS` | 1:a = vanliga händelser, 2:a = födelsedagar, 3:e = helgdagar |
| `SKY` | Väderentiteten |
| `TOMORROW` | En `input_text` med en kort text om morgondagens väder (valfri) |

## Bra att veta

- Widgeten hämtar ny data ungefär var 30:e minut. Hur ofta den faktiskt uppdateras bestämmer Android.
- Vissa kopplingar hämtar bara data när man trycker. Då visas knappen **Läs in** i stället.
- Att trycka på en händelse öppnar ingenting, eftersom kalendern inte har länkar till enskilda händelser.

## Fler projekt

Fler Home Assistant-grejer finns på [github.com/Kenn1b](https://github.com/Kenn1b), bland annat [väderkortet med klädråd](https://github.com/Kenn1b/ha-vader-kladrad) som ger morgondagens prognos till den här widgeten.

---

<sub>BGLD-SYSTEM</sub>
