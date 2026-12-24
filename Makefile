.PHONY: quick-ci ci architecture-check copy-check performance-check lint lint-fix format format-check typecheck test-fast test-campaign test build campaign-health

quick-ci: architecture-check copy-check lint format-check typecheck test-fast

ci: architecture-check copy-check performance-check lint format-check test build campaign-health

architecture-check:
	pnpm run architecture:check

copy-check:
	pnpm run copy:check

performance-check:
	pnpm run performance:check

lint:
	pnpm exec eslint .

lint-fix:
	pnpm exec eslint . --fix

format:
	pnpm exec prettier --write .

format-check:
	pnpm exec prettier --check .

typecheck:
	pnpm exec tsc --noEmit

test-fast:
	pnpm run test:fast

test-campaign:
	pnpm run test:campaign

test:
	pnpm exec vitest run --coverage

build:
	pnpm run build

campaign-health:
	pnpm run campaign:health
