# Lab 03 — Docker Volumes, Custom Bridge Networking & Compose v2

> **Syllabus mapping:**
> - `s04-l02`–`s04-l10`: Volumes, Bind Mounts, Data Persistence & Recovery
> - `s04-l11`–`s04-l18`: Custom Bridge Networks, Multi-Network Isolation & DNS Discovery
> - `s05-l13`–`s05-l18`: Docker Compose, `compose.yaml` & `.env` Interpolation
> **Companion guide:** [study-guide/02-docker.md](../../../study-guide/02-docker.md#4-data-persistence--volumes) · Mock Rounds: `s14-rp05`, `s14-rp06`, `s14-rp08`

## Architecture Overview

```text
Host :8080 ──► [ web (nginx:1.27-alpine) ] ──(app_net bridge + DNS 127.0.0.11)──► [ db (postgres:17-alpine) ]
                     │                                                                   │
         ./html (read-only bind mount :ro)                                    pgdata (named volume)
```

---

## Files in This Lab

| File | Purpose |
|---|---|
| `.env.example` | Safe template for Compose variable interpolation (`APP_PORT`, `POSTGRES_*`) |
| `docker-compose.yml` | Modern Compose v2 stack (`web` + `db`, named volume `pgdata`, custom bridge `app_net`, healthchecks) |
| `html/index.html` | Clean status page bind-mounted read-only into `nginx` |

---

## Step-by-Step Walkthrough

Change into this directory first:

```bash
cd labs/docker/03-volumes-and-networking
```

### Step 1: Create `.env` from `.env.example` and validate Compose syntax

**Bash / macOS / Linux:**

```bash
cp .env.example .env
docker compose config
```

**PowerShell (Windows):**

```powershell
Copy-Item .env.example .env
docker compose config
```

Expected: `docker compose config` prints the resolved YAML with `${APP_PORT}` = `8080`, `${POSTGRES_DB}` = `appdb`, etc., and exits `0`.

### Step 2: Launch the stack and verify healthchecks

```bash
docker compose up -d
docker compose ps
```

Notice `web` waits for `db` to pass `pg_isready` (`condition: service_healthy`) before starting. Check the web page:

```bash
curl http://localhost:8080
```

### Step 3: Verify DNS service discovery on custom bridge `app_net` (`s04-l15`, `s04-l17`)

Because `web` and `db` share a **user-defined bridge network** (`app_net`), Docker's embedded DNS server at `127.0.0.11` resolves service/container names automatically:

```bash
docker compose exec web cat /etc/resolv.conf
docker compose exec web getent hosts db
docker compose exec web ping -c 2 db
```

Expected output:

```text
nameserver 127.0.0.11
...
172.18.0.2      db
PING db (172.18.0.2): 56 data bytes
64 bytes from 172.18.0.2: seq=0 ttl=64 time=0.08 ms
```

> **Compare with default `bridge` (`docker0`):** Containers on the default `bridge` network **cannot** resolve each other by name (`ping db` fails); only custom/user-defined bridges get `127.0.0.11` DNS discovery.

### Step 4: Network isolation with `--internal` `backend_net` (`s04-l15`, `s04-l16`, `s04-l18`)

In production, your database should sit on an **internal** network with no external/internet routing, while only the API/backend connects to both networks:

```bash
# Equivalent CLI isolation demo:
docker network create frontend_net
docker network create --internal backend_net
```

See the commented `backend_net` block inside `docker-compose.yml` (`internal: true`). A container attached only to `backend_net` cannot reach the internet or containers on `frontend_net` unless a dual-homed service joins both (`docker network connect backend_net api`).

### Step 5: Verify read-only bind mount vs named volume (`s04-l04`, `s04-l06`, `s04-l07`)

Test that `./html` is mounted **read-only** inside `web` (`:ro`), protecting host files even if nginx is compromised:

```bash
docker compose exec web sh -c "touch /usr/share/nginx/html/hack.txt"
```

Expected error:

```text
touch: /usr/share/nginx/html/hack.txt: Read-only file system
```

Now write data to Postgres (stored in named volume `pgdata`):

```bash
docker compose exec db psql -U app -d appdb -c "CREATE TABLE IF NOT EXISTS visits(id serial PRIMARY KEY, note text); INSERT INTO visits(note) VALUES ('persisted across down');"
docker compose exec db psql -U app -d appdb -c "SELECT * FROM visits;"
```

### Step 6: Prove data persistence across `docker compose down` (`s04-l09`, `s05-l16`)

`docker compose down` **destroys** the `web` and `db` containers and the `app_net` network, while **preserving** named volumes (`pgdata`):

```bash
docker compose down
docker volume ls | grep pgdata
docker compose up -d
docker compose exec db psql -U app -d appdb -c "SELECT * FROM visits;"
```

Expected: the `'persisted across down'` row is still present!

### Step 7: Full teardown (including volumes)

When finished, remove containers, network, **and** the `pgdata` volume:

```bash
docker compose down -v
```

---

## Interview Takeaways (Spoken-Ready)

1. **Named volumes vs bind mounts:** Use **named volumes** (`pgdata`) for databases and stateful workloads—Docker manages permissions, backups, and volume drivers portably. Use **bind mounts** (`./html:/usr/share/nginx/html:ro`) for local source hot-reload or injecting host config files (prefer `:ro` whenever the container doesn't need write access).
2. **`docker compose down` vs `down -v`:** Plain `down` tears down containers and networks but keeps named volumes safe; adding `-v` deletes named volumes too—never run `down -v` casually against a database you need to keep.
3. **Why custom bridge networks matter:** Default `bridge` lacks name-based DNS resolution and isolates poorly. User-defined bridges provide automatic `127.0.0.11` DNS discovery, per-network isolation, and `--internal` segmentation so databases never expose direct routes to the internet or frontend tier.
4. **`.env` hygiene:** Commit `.env.example` with non-sensitive defaults; keep real `.env` files gitignored so secrets are never checked into source control.
