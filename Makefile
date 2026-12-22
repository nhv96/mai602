# One-command setup for the whole project. Needs only Docker and make.
# Run `make` to start the app, `make help` to list everything else.

COMPOSE := docker compose

.DEFAULT_GOAL := up
.PHONY: help check-docker up start stop logs model check-model tunnel test e2e preview build-check shell api-types clean

help: ## Show this list
	@grep -E '^[a-zA-Z0-9_-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-12s %s\n", $$1, $$2}'

check-docker:
	@docker info >/dev/null 2>&1 || { \
	  echo "Docker is not running (or not installed). Install Docker, start it, then try again."; exit 1; }
	@$(COMPOSE) version >/dev/null 2>&1 || { \
	  echo "Docker Compose v2 is missing. Install the 'docker compose' plugin."; exit 1; }

up: check-docker ## Build and start the app with live reload (http://localhost:5173). Ctrl+C stops it
	$(COMPOSE) up --build web

check-model:
	@test -f model/models/price_mid.txt || { \
	  echo "The trained model files are missing. They are not in git: put them in ./model/models (see README, 'Connect the real model')."; exit 1; }

model: check-docker check-model ## Start the app together with the real price model (app :5173, model :8000)
	VITE_MODEL_API_URL=http://localhost:8000 $(COMPOSE) --profile model up --build web model

tunnel: check-docker check-model ## Put the app with the real model on the internet through Cloudflare (Ctrl+C closes it)
	@command -v cloudflared >/dev/null 2>&1 || { echo "cloudflared is not installed. See README, 'Share on the internet'."; exit 1; }
	$(COMPOSE) --profile public up --build --detach --wait public model
	@echo "Opening the tunnel. Share the https://...trycloudflare.com address below. Ctrl+C closes it."
	@trap '$(COMPOSE) --profile public stop public model' EXIT; cloudflared tunnel --url http://localhost:8081

start: check-docker ## Same as 'up' but in the background
	$(COMPOSE) up --build --detach --wait web
	@echo "App is running at http://localhost:5173  (make logs / make stop)"

stop: check-docker ## Stop everything that is running
	$(COMPOSE) --profile test --profile preview --profile e2e --profile model --profile public down

logs: check-docker ## Follow the app logs
	$(COMPOSE) logs --follow web

test: check-docker ## Type check, unit tests and screen tests
	$(COMPOSE) --profile test run --rm --build test

e2e: check-docker ## Browser tests against the production build (desktop and phone)
	$(COMPOSE) --profile e2e run --rm --build e2e npx playwright test --pass-with-no-tests
	$(COMPOSE) --profile e2e down

preview: check-docker ## Production build served by nginx (http://localhost:8080)
	$(COMPOSE) --profile preview up --build preview

shell: check-docker ## Open a shell inside the dev container
	$(COMPOSE) run --rm web sh

api-types: check-docker ## Regenerate src/model/api-types.ts from docs/model-api.yaml
	$(COMPOSE) run --rm web npm run api:types

clean: check-docker ## Remove containers, packages volume and built images (use after changing package.json)
	$(COMPOSE) --profile test --profile preview --profile e2e --profile model --profile public down --volumes --rmi local --remove-orphans
