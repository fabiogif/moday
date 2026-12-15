# production-operations Specification

## Purpose
Defines the operational guarantees of the Moday backend in production: scheduled jobs actually run (once), real-time events reach the browser, dependency health is observable, and deploys do not disrupt stateful services or ship with missing secrets.

## Requirements

### Requirement: Scheduled jobs run in production
The production environment SHALL execute every job registered in the application schedule at its configured time: batch expiry, trial expiry and trial notifications, tenant metrics, overdue invoices, admin alerts, old-order archiving, scheduled-order processing, dunning rules, scheduled downgrades and LGPD data purge.

#### Scenario: Schedule is visible in production
- **WHEN** an operator lists the schedule in the production backend
- **THEN** every job above is listed with its frequency, not only the framework's example command

#### Scenario: Scheduled order becomes due
- **WHEN** a sales order scheduled for a past time is still in `orcamento`
- **THEN** within one minute it is moved to `aprovado`

### Requirement: Each scheduled run executes exactly once
For each due time, a scheduled job SHALL be executed by a single scheduler process. Two executors running the same schedule SHALL NOT coexist in production.

#### Scenario: One execution per minute
- **WHEN** the per-minute scheduled-order job is due
- **THEN** it is started once, not once per executor

### Requirement: Disabled integrations are not scheduled
Scheduled tasks that depend on a disabled integration (Evolution/WhatsApp health check, disabled on 2026-10-01) SHALL NOT be part of the schedule. The schedule in production SHALL match the schedule in the repository after a deploy.

#### Scenario: Deploy after manual server edit
- **WHEN** a deploy runs
- **THEN** the production schedule does not contain the Evolution health check

### Requirement: Real-time events are delivered
Broadcast events (e.g. `order.created`, order status changes) SHALL be published by the backend to a running WebSocket server reachable from the backend on the internal network. Browsers on `rest.albatec.com.br` SHALL be able to open a WebSocket to that server over TLS (port 443).

#### Scenario: Order created
- **WHEN** an order is created and the event is broadcast
- **THEN** the publish succeeds and no `Pusher error` is logged

#### Scenario: Browser subscribes
- **WHEN** an authenticated user opens the dashboard on `rest.albatec.com.br`
- **THEN** the WebSocket handshake to `wss://rest.albatec.com.br/app/<key>` succeeds

### Requirement: Detailed health check
The backend SHALL expose a public, rate-limited `GET /api/health/detailed` that reports, as booleans only, whether the database, Redis, required configuration (application key, JWT secret) and the SMTP server (connect and authenticate, without sending mail) are healthy. It SHALL return HTTP 200 when all checks pass and HTTP 503 otherwise, and SHALL NOT include any configuration value in the response.

#### Scenario: All dependencies healthy
- **WHEN** all dependencies are reachable and configured
- **THEN** the response is 200 with `status: ok` and every check `true`

#### Scenario: Redis down
- **WHEN** Redis is unreachable
- **THEN** the response is 503 with `status: degraded` and `checks.redis: false`

#### Scenario: Secret not leaked
- **WHEN** the JWT secret is empty
- **THEN** the response is 503 with `checks.config: false` and the body contains no configuration value

### Requirement: Container health reflects the PHP runtime
The application container health status SHALL be unhealthy when the PHP-FPM process does not accept connections.

#### Scenario: PHP-FPM not listening
- **WHEN** PHP-FPM is not accepting connections
- **THEN** the container healthcheck fails

### Requirement: Deploys do not recreate stateful services
A backend deploy SHALL NOT recreate or restart the MySQL and Redis containers.

#### Scenario: Deploy keeps Redis running
- **WHEN** a backend deploy completes
- **THEN** the MySQL and Redis containers keep the same start time as before the deploy

### Requirement: Deploy blocked on missing JWT secret
A backend deploy SHALL fail before recreating containers when the production JWT secret is empty.

#### Scenario: Empty JWT secret
- **WHEN** the production environment has an empty `JWT_SECRET`
- **THEN** the deploy job fails with an explicit error and running containers are untouched

### Requirement: Application logs are rotated and visible in container logs
Production application logs SHALL be rotated daily with bounded retention and SHALL also be emitted to the container's standard error stream.

#### Scenario: Error appears in container logs
- **WHEN** the application logs an error
- **THEN** it appears in `docker logs moday-backend` and in that day's log file
