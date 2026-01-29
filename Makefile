# Buat yang baru (PENTING: pakai TAB)
.PHONY: help dev dev-d logs down clean

help:
	@echo "Available commands:"
	@echo "  make dev       - Start development mode"
	@echo "  make logs      - Show logs"
	@echo "  make down      - Stop containers"

dev:
	docker-compose -f docker-compose.dev.yml up --build

dev-d:
	docker-compose -f docker-compose.dev.yml up -d --build

logs:
	docker-compose -f docker-compose.dev.yml logs -f

logs-api:
	docker-compose -f docker-compose.dev.yml logs -f api

logs-db:
	docker-compose -f docker-compose.dev.yml logs -f postgres

down:
	docker-compose -f docker-compose.dev.yml down

down-v:
	docker-compose -f docker-compose.dev.yml down -v

shell-api:
	docker-compose -f docker-compose.dev.yml exec api sh

shell-db:
	docker-compose -f docker-compose.dev.yml exec postgres psql -U postgres -d taskdb

clean:
	docker-compose -f docker-compose.dev.yml down -v --rmi all

ps:
	docker-compose -f docker-compose.dev.yml ps

restart:
	docker-compose -f docker-compose.dev.yml restart

restart-api:
	docker-compose -f docker-compose.dev.yml restart api
EOF