# Car import price check

A web app that helps people in Sweden import a used car from another European country.
Course project and user-test prototype.

**Current state: the screens are a static design (Dec 2026 revamp).** Every text and number is sample content in
`src/data.ts`; nothing is calculated and no model is called. Buttons that have no page behind them do nothing.
The old model-connected screens were removed; `src/domain` and `src/model` are kept for when the backend is added.

Design: [docs/design-spec.md](docs/design-spec.md) · Model contract: [docs/model-api.yaml](docs/model-api.yaml)

## Prerequisites

Everything runs inside Docker, so you do **not** need Node.js, npm or any other tool on your computer.

| Need | Notes |
|---|---|
| **Docker** with **Docker Compose v2** | [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows, macOS, Linux) or Docker Engine + the `docker compose` plugin (Linux). Check with `docker compose version`. Docker must be **running**. |
| **make** | Ships with macOS (Xcode command line tools) and most Linux (`sudo apt install make`). On Windows use WSL 2 (Docker Desktop's WSL integration on) or Git Bash with make installed. |
| **git** | To clone the repository. |
| **Free ports** | `5173` (dev server) and `8080` (production preview). |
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
| `make start` | Same, but in the background |
| `make stop` | Stop everything |
| `make logs` | Follow the app logs |
| `make test` | Type check, unit tests and screen tests |
| `make e2e` | Browser tests against the production build (none exist right now) |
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

Set the model service's address. Empty means mock.

```bash
VITE_MODEL_API_URL=http://localhost:8000 make
```

The service must:

1. answer `POST /estimate` as described in `docs/model-api.yaml`
2. allow requests from the website's address (CORS)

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
| `src/pages` | One file per screen (`buyer/`, `dealer/`, `Landing.tsx`) |
| `src/ui` | Shared parts: header, stepper, badges |
| `src/data.ts` | All sample numbers and lists shown on the screens |
| `src/styles.css` | The one stylesheet. Colours are the variables at the top |
| `e2e` | Browser tests (none right now, the old ones tested the removed screens) |

- **More brands or models:** add rows in `src/model/catalog.ts`.
- **Cost defaults:** `src/domain/assumptions.ts`. Some are example values, see the design spec, section 6.4.
- **Changed contract:** edit `docs/model-api.yaml`, then run `npm run api:types` and the tests.

```bash
make api-types
```

## Trying error screens

With the mock, add `?demoError=1` to the address to make the price service fail, and `?demoError=0` to stop.
A model year before 2005 gives "not enough data".

## Data

Market data behind the model: KTHESAT European used car market (Hugging Face), snapshot October 2026,
license CC BY-NC-SA 4.0 (non-commercial).
