# Meural / Aura / Nixplay

Vernetzte Bilderrahmen: steuern Sie Ihre Meural-Rahmen mit Gladys.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Meural / Aura / Nixplay** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Reiter **Konfiguration**, tragen Sie E-Mail und Passwort Ihres Meural-Kontos ein und speichern Sie. Die Schaltfläche **Verbindung testen** prüft die Angaben und zählt Ihre Rahmen. Das Aktualisierungsintervall (60 s bis 1 h, standardmäßig 5 min) legt fest, wie oft die Cloud gelesen wird.

Derzeit werden nur **Meural**-Rahmen unterstützt. Aura- und Nixplay-Rahmen werden noch nicht unterstützt. Die Integration nutzt die Cloud: Sie braucht eine Internetverbindung und sendet Ihre Zugangsdaten nur an den Meural-Dienst. Alle Länder werden unterstützt.

## Verwendung

Jeder Rahmen Ihres Kontos wird zu einem Gerät mit einem Schalter **Anzeige** (an = aktiv, aus = Standby). Fügen Sie sie im Reiter Erkennung hinzu.

## Szenen und Dashboards

- **Auslöser** _Anzeige eines Rahmens geändert_: wird ausgelöst, wenn ein Rahmen aktiv wird oder in Standby geht. Filter nach Rahmen und neuem Zustand; `state` und `name` stehen als Variablen bereit.
- **Aktion** _Rahmen aktivieren oder in Standby_: schaltet die Anzeige ein oder aus. Ausgabe: `state`.
- **Aktion** _Rahmen aktualisieren_: liest die Cloud sofort. Ausgaben: `frames` (gefunden) und `awake`.
- **Widget** _Bilderrahmen_: der Zustand jedes Rahmens und eine Aktualisierungsschaltfläche.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-meural-aura-nixplay/issues).
