# kanban-board-web

The Angular frontend for my [Kanban board API](https://github.com/aimenjs4/kanban-board-api), built at school for Modul 294. You sign in through Keycloak and then manage boards, columns, tasks and users. Normal users can only view things. Admins can also create, edit and delete.

Built with Angular 21, Angular Material and angular-oauth2-oidc. The tests run on Vitest.

## Run it

First start the backend and Keycloak (the [API repo](https://github.com/aimenjs4/kanban-board-api) explains how). The frontend expects Keycloak on port 8080 with the realm `kanban-board` and the client `kanban-frontend`, and the API on port 9090.

```
npm install
npm start
```

Then open http://localhost:4200. The dev server forwards every request to `/api` to the backend.
