/**
 * Rollen des Keycloak-Realms `kanban-board`.
 *
 * Die Namen entsprechen exakt den Realm-Rollen im Access-Token
 * (`realm_access.roles`). Das Backend bildet sie in SecurityConfig auf
 * `ROLE_USER` bzw. `ROLE_ADMIN` ab und prueft sie mit @PreAuthorize.
 */
export class AppRoles {
  static Read = 'USER';
  static Admin = 'ADMIN';
}
