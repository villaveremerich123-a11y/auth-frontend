# AuthFrontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.19.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
## 💡 Reflection Questions

1. **Three Main Modern Angular Features & DX:** Standalone components (`standalone: true`), `inject()` dependency injection, and signals (`isLoading`, `error`). They cut boilerplate, remove unnecessary `NgModule` files, and make state and dependencies easier to trace.
2. **Signals vs. RxJS:** Signals hold synchronous reactive state with automatic change tracking and clean template reads (`error()`). RxJS is best for asynchronous event streams, HTTP requests, retries, and operators like `catchError` or `switchMap`.
3. **Auth Interceptor vs. Error Interceptor:** An auth interceptor automatically attaches the JWT token to outgoing requests, while an error interceptor centralizes handling for failures like `401` unauthorized responses or server/network errors so components don't repeat error logic.
4. **Route Guards:** Route guards protect private routes (`authGuard`) and redirect logged-in users away from auth pages (`guestGuard`). This prevents unauthorized access and gives users smoother navigation instead of hitting broken or restricted views.
5. **Lazy Loading:** Lazy loading splits route bundles so feature code loads only when visited. It reduces initial bundle size, speeds up first load, and keeps startup performance fast as the app grows.
6. **Single Source of Truth in `AuthService`:** `AuthService` centralizes authentication state (`isLoading`, `error`, user/token handling) and API calls in one place. Components stay focused on UI and forms rather than duplicating auth logic or risking out-of-sync state.
7. **Frontend–Backend Connection Challenges:** Key hurdles included hitting `ERR_CONNECTION_REFUSED` when the backend wasn't running or ports/URLs didn't line up, plus matching request payloads and handling backend error responses cleanly. Verifying the server/port in DevTools (`Network` and `Console`), aligning form payloads, and surfacing backend error messages resolved them.
8. **Adding a New Feature (e.g., Profile Editing):** Create a feature component using `ReactiveFormsModule` and form validation, add a service method for the API call, wire up route protection/lazy loading if needed, and reuse existing loading/error state and interceptor patterns.
9. **Frontend Security Considerations:** Angular's built-in template sanitization helps prevent XSS, while reactive form validation and route guards help block invalid input and unauthorized route entry. Tokens should be stored carefully (avoiding sensitive data leaks) and paired with HTTPS, proper CORS, and backend validation.
10. **Integrative Programming Concepts:** It connects a typed Angular SPA frontend with a RESTful Express/TypeORM/MySQL backend over HTTP/JSON, combining UI state management, route security, input validation, token-based auth, and end-to-end error handling into one cohesive system.