# Car import price check

A web app that helps people in Sweden import a used car from another European country.
Course project and user-test prototype.

**Current state (Dec 2026):** every screen is connected to the price model. They use the mock model, or the real one with
`make model`. Only the import checklist (private buyer) is fixed text. The dealer's
"Upload list (.csv)", "Paste resale prices" and "Export to Excel" buttons, and the settings links on the compare page, do nothing yet (they show a "not part of this
prototype" note).

Design: [docs/design-spec.md](docs/design-spec.md) · Model contract: [docs/model-api.yaml](docs/model-api.yaml)

## Prerequisites

Everything runs inside Docker, so you do **not** need Node.js, npm or any other tool on your computer.

| Need | Notes |
|---|---|
| **Docker** with **Docker Compose v2** | [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows, macOS, Linux) or Docker Engine + the `docker compose` plugin (Linux). Check with `docker compose version`. Docker must be **running**. |
| **make** | Ships with macOS (Xcode command line tools) and most Linux (`sudo apt install make`). On Windows use WSL 2 (Docker Desktop's WSL integration on) or Git Bash with make installed. |
| **git** | To clone the repository. |
| **Free ports** | `5173` (dev server), `8080` (production preview) and `8000` (price model). |
| **Disk and internet** | About 1 GB of disk and an internet connection for the first build (images and packages are downloaded once). |

Tested with Docker 27 and Compose 2.29.

## Quick start

```bash
git clone <repository-url>
cd mai602
make
```

Open http://localhost:5173. The first run takes a few minutes while Docker builds the image; later runs are fast.
Edits to files in `src/` show up in the browser at once. Press `Ctrl+C` to stop.

## Commands

Run `make help` to see this list in the terminal.

| Command | What it does |
|---|---|
| `make` (or `make up`) | Build and start the app with live reload, http://localhost:5173 |
| `make model` | Start the app together with the real price model (needs `./model`, see below), model on http://localhost:8000 |
| `make start` | Same, but in the background |
| `make stop` | Stop everything |
| `make logs` | Follow the app logs |
| `make test` | Type check, unit tests and screen tests |
| `make e2e` | Browser tests against the production build (none exist right now) |
| `make tunnel` | Put the app **with the real model** on the internet through a Cloudflare tunnel (needs `./model` and `cloudflared`, see "Share on the internet") |
| `make preview` | Production build served by nginx, http://localhost:8080 |
| `make shell` | Open a shell inside the dev container |
| `make api-types` | Regenerate `src/model/api-types.ts` from `docs/model-api.yaml` |
| `make clean` | Remove containers, volumes and images. **Run this after changing `package.json`**, then `make` again |

<details>
<summary>Without make (plain Docker commands)</summary>

```bash
docker compose up --build web                                  # make up
docker compose --profile test run --rm --build test            # make test
docker compose --profile e2e run --rm --build e2e              # make e2e
docker compose --profile preview up --build preview            # make preview
docker compose up --build --renew-anon-volumes web             # after changing package.json
```

</details>

### Troubleshooting

- **"Docker is not running"**: start Docker Desktop (or `sudo systemctl start docker` on Linux).
- **"port is already allocated"**: another program uses 5173 or 8080. Close it, or run `make stop` first.
- **"permission denied" talking to Docker on Linux**: add yourself to the docker group
  (`sudo usermod -aG docker $USER`), then log out and in.
- **Files in the project become owned by the wrong user on Linux**: the container runs as user id 1000; this is
  fine when your own id is 1000 (check with `id -u`).

## Connect the real model

The ad reader (paste an ad, get the car fields) works best with **Ollama installed on your computer**
(not in Docker). Install it from ollama.com, then pull the model once:

```bash
ollama pull llama3.2:3b
```

The model container finds it at `http://host.docker.internal:11434`. Without Ollama the app still works,
but the ad reader falls back to simple text rules and misses fields more often.

- **Windows / Mac (Docker Desktop):** nothing more to do.
- **Linux:** Ollama listens on `127.0.0.1` only, which the container cannot reach. Make it listen on all
  interfaces: `sudo systemctl edit ollama`, add `Environment="OLLAMA_HOST=0.0.0.0"` under `[Service]`,
  then `sudo systemctl restart ollama`. If you use the `ufw` firewall, let Docker's address range reach
  Ollama, otherwise the container times out: `sudo ufw allow from 172.16.0.0/12 to any port 11434 proto tcp`.
  Keep port 11434 closed to other machines.
- **Other address or model:** set `OLLAMA_URL` or `OLLAMA_MODEL`, `OLLAMA_TIMEOUT` (seconds, default 60), `OLLAMA_NUM_CTX` (default 4096) in your shell or `.env`. If you raise `OLLAMA_TIMEOUT` above 90, also set `VITE_MODEL_TIMEOUT` (seconds, the browser's wait, default 90) higher before `make model`.

The price model's code is in `model/` (see `model/README.md`). Its trained files are **not in git**
(about 80 MB): `model/models/` and `model/data/` are in `.gitignore`. Everybody puts their own copy there:

```
model/models/price_low.txt  price_mid.txt  price_high.txt  meta.json
model/data/listings.parquet            (only for "similar ads")
```

Then start the app and the model together:

```bash
make model
```

The model runs in Docker at http://localhost:8000 (API docs at http://localhost:8000/docs); the app at
http://localhost:5173 then uses it instead of the mock. Without the trained files plain `make` still works with the mock.

## Share on the internet

`make tunnel` builds the production app, starts the model, and opens a temporary public address with
[Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/) (`cloudflared`, no account needed).
Share the `https://...trycloudflare.com` address it prints. Ctrl+C closes the tunnel and stops the containers.

- The browser only talks to one address. nginx passes `/api/...` on to the model container (`docker/nginx.conf`), so
  "localhost" is never used by the visitor's browser. The app is served locally at http://localhost:8081.
- The address changes every time. For a fixed address on your own domain, use a named tunnel (`cloudflared tunnel login`, `create`, `route dns`, `run`).
- There is no login: anyone with the address can use the app and, through the model, your local Ollama.

To use a model that runs somewhere else: `VITE_MODEL_API_URL=http://host:8000 make`.

The service must answer the endpoints in `docs/model-api.yaml` and allow requests from the website's address (CORS).
The app asks `GET /options` first and shows the "no estimate" screen for makes, models, years or countries the model
does not know (the service itself answers every car).

**Find cars** also needs a file `public/price-table.json` with prices computed in advance
(without it the screen says the table is not available):

```json
{
  "entries": [
    {
      "car": { "make": "volkswagen", "model_group": "golf", "reg_year": 2020, "mileage_km": 60000,
               "fuel": "petrol", "transmission": "automatic", "power_hp": 150 },
      "estimates": { "DE": { "...": "one model response" }, "SE": { "...": "one model response" } }
    }
  ]
}
```

## Where things are

| Folder | Content |
|---|---|
| `src/domain` | Landed cost, margin, flags, ranking, search. No screen code |
| `src/model` | Model interface, mock, HTTP client, car list (not used by the screens now) |
| `model` | The price model service (Python). Its trained files are not in git, see "Connect the real model" |
| `src/pages` | One file per screen (`buyer/`, `dealer/`, `Landing.tsx`) |
| `src/ui` | Shared parts: header, stepper, badges |
| `src/data.ts` | The import checklist text and country names |
| `src/styles.css` | The one stylesheet. Colours are the variables at the top |
| `e2e` | Browser tests (none right now, the old ones tested the removed screens) |

- **More brands or models:** add rows in `src/model/catalog.ts`.
- **Cost defaults:** `src/domain/assumptions.ts`. Some are example values, see the design spec, section 6.4.
- **Changed contract:** edit `docs/model-api.yaml`, then run `npm run api:types` and the tests.

```bash
make api-types
```

## A/B test (transparency)

Open the app with `?s=1` for version A (normal, also the default) or `?s=2` for version B (less transparent).
The choice lasts for that browser tab. See [docs/ab-test-decisions.md](docs/ab-test-decisions.md).

## Trying error screens

With the mock, add `?demoError=1` to the address to make the price service fail, and `?demoError=0` to stop.
A model year before 2005 gives "not enough data".

## Data

Market data behind the model: KTHESAT European used car market (Hugging Face), snapshot October 2026,
license CC BY-NC-SA 4.0 (non-commercial).
