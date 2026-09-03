# Kanban Board Frontend – Modul 294

Angular-Frontend zur REST-API des Kanban Boards aus Modul 295.

## Autor
**Name:** Aimen Labidi
**Modul:** 294 – Frontend einer interaktiven Webapplikation realisieren

## Technologiestack
| Technologie | Version | Zweck |
|---|---|---|
| Angular | 21 | Frontend-Framework (zoneless, Standalone Components) |
| Angular Material | 21 | UI-Komponenten |
| angular-oauth2-oidc | 20 | OAuth2 / OpenID Connect gegen Keycloak |
| @auth0/angular-jwt | 5 | Access-Token dekodieren |
| ngx-translate | 17 | Übersetzungen |
| Vitest | 4 | Unit-Tests |
| ESLint | 9 | Linting (Konfiguration des Demo-Projekts) |
| Node.js | 22 / 24 | Laufzeitumgebung |

## Projektstruktur
```
src/
├── app.roles.ts              Rollen USER und ADMIN
├── silent-refresh.html       Ziel für die stille Token-Erneuerung
├── app/
│   ├── app.component.*       Rahmen: Menü, Kopfzeile, Abmelden
│   ├── app.config.ts         Provider und OAuth-Konfiguration
│   ├── app.routes.ts         Routen mit Guard und Rollen
│   ├── components/           app-header, app-login, base, confirm-dialog
│   ├── dataaccess/           board, boardColumn, task, user
│   ├── dir/                  appAutofocus, appIsInRole, appIsInRoles
│   ├── guard/                appCanActivate
│   ├── interceptor/          X-XSRF-TOKEN
│   ├── pages/                dashboard, board-list, board-detail,
│   │                         column-list, column-detail, task-list,
│   │                         task-detail, user-list, user-detail, no-access
│   └── service/              board, board-column, task, user,
│                             app.auth, header, mat.intl
├── assets/i18n/de_CH.json    Texte
└── environments/             backendBaseUrl, frontendBaseUrl
```

## Konfiguration

| Was | Wert |
|---|---|
| Frontend | http://localhost:4200 |
| API | http://localhost:9090/api/ |
| Keycloak | http://localhost:8080 |
| Realm | `kanban-board` |
| Client (Frontend) | `kanban-frontend` – public, Standard Flow + PKCE (S256) |
| Client (curl/Postman/Swagger) | `kanban-app` – public, Direct Access Grants |
| Datenbank | PostgreSQL, `kanban-board`, Port 5432 |

Der Client `kanban-frontend` benötigt in Keycloak:

| Einstellung | Wert |
|---|---|
| Valid redirect URIs | `http://localhost:4200/*` |
| Valid post logout redirect URIs | `http://localhost:4200/*` |
| Web origins | `http://localhost:4200` |
| Standard flow | aktiviert |
| Direct access grants | deaktiviert |

### Benutzer und Rollen

| Benutzer | Passwort | Realm-Rollen | Rechte in der Applikation |
|---|---|---|---|
| `adminuser` | siehe SETUP-LOCAL des Backends | ADMIN, USER | Vollzugriff inklusive Benutzerverwaltung |
| `testuser` | siehe SETUP-LOCAL des Backends | USER | Lesen, Aufgaben erfassen und bearbeiten |

Die Rollen stehen im Access-Token unter `realm_access.roles`. Das Backend bildet sie
auf `ROLE_USER` bzw. `ROLE_ADMIN` ab und prüft sie mit `@PreAuthorize`.

## Start

Voraussetzung: PostgreSQL, Keycloak und das Backend aus Modul 295 laufen.

```bash
npm install
npm start          # ng serve --proxy-config proxy.conf.json, Port 4200
```

Der Port 4200 ist zwingend: das Backend erlaubt CORS ausschliesslich für
`http://localhost:4200`.

## Weitere Befehle

```bash
npm run build      # Produktions-Build nach dist/
npm test           # Unit-Tests mit Vitest
npm run lint       # ESLint mit den Einstellungen des Demo-Projekts
```

## Rollenabhängige Anzeige

| Ort | Nur für ADMIN sichtbar |
|---|---|
| Menü | Eintrag «Benutzer» |
| Board-Liste | Schaltfläche «Neues Board erfassen», Bearbeiten und Löschen je Zeile |
| Spalten-Liste | Schaltfläche «Neue Spalte erfassen», Bearbeiten und Löschen je Zeile |
| Aufgaben-Liste | Löschen je Zeile |
| Aufgaben-Formular | Auswahlfeld «Zugewiesen an» |

Zusätzlich sind die Routen mit `appCanActivate` und `data.roles` geschützt; ohne
passende Rolle leitet der Guard auf `/noaccess` um.

## Validierung

| Feld | Regel im Frontend | Regel im Backend |
|---|---|---|
| board.title | required, maxLength 150 | `@NotBlank @Size(max = 150)` |
| board.description | maxLength 1000 | `@Size(max = 1000)` |
| board.owner | required (Auswahl) | Pflicht-Query-Parameter `ownerId` |
| column.title | required, maxLength 100 | `@NotBlank @Size(max = 100)` |
| column.position | required, min 1, nur Ziffern | `@NotNull` |
| task.title | required, maxLength 200 | `@NotBlank @Size(max = 200)` |
| task.description | maxLength 2000 | `@Size(max = 2000)` |
| task.position | required, min 1, nur Ziffern | `@NotNull` |
| user.username | required, maxLength 100 | `@NotBlank @Size(max = 100)` |
| user.email | required, E-Mail-Format, maxLength 255 | `@NotBlank @Email @Size(max = 255)` |

## Besonderheiten der Backend-Anbindung

- `DELETE` beantwortet das Backend mit **204 No Content**; die Erfolgsprüfung im
  Frontend vergleicht deshalb auf `204` und nicht auf `200`.
- Beim Anlegen wird das Feld `id` aus dem Rumpf entfernt. Eine mitgesendete `id`
  würde im Backend einen bestehenden Datensatz überschreiben statt einen neuen
  anzulegen.
- Beziehungen werden als Query-Parameter übergeben (`ownerId`, `boardId`,
  `columnId`, `assigneeId`), nicht im Rumpf.
- Spalte und zugewiesene Person eines Tasks lassen sich nachträglich nicht
  ändern: `PUT /api/tasks/{id}` übernimmt im Backend nur Titel, Beschreibung
  und Position. Die beiden Felder sind im Bearbeiten-Modus deshalb gesperrt.
- Ein Task enthält im JSON keine `columnId` (`@JsonIgnore`). Die Spalte wird
  beim Anlegen über den Query-Parameter der Route mitgegeben.
- `GET /api/users` ist nur für ADMIN erlaubt; das Zuweisungsfeld ist daher an
  die Rolle gebunden.
