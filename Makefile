.PHONY: build start storybook unit integration-test story-test npm lint lint-css clean

build: npm
	npx vite build --config .config/vite.config.js

start: npm
	npx vite --config .config/vite.config.js --port 8000 --host

storybook: npm
	npx storybook dev -c .config/storybook -p 6006 --host 0.0.0.0 --no-open

unit: npm
	npx vitest run --config .config/vitest.config.js

integration-test: build
	playwright test --config .config/playwright.config.cjs

story-test: npm
	PLAYWRIGHT_BROWSERS_PATH=$(devbox-browsers) \
		npx vitest run --config .config/vitest.storybook.config.js

# Vitest's Playwright opens the browsers devbox's Playwright installed
devbox-browsers = $(dir $(shell playwright install --dry-run webkit \
	| awk '/location/ { print $$3; exit }'))

npm: .make-timestamp.npm
.make-timestamp.npm: package.json package-lock.json
	npm install --silent
	@touch $@

lint: lint-css
	yamllint --strict .
	prettier --check .
	editorconfig-checker

lint-css: npm
	npx stylelint --config .config/stylelintrc.json src/css/

clean:
	-rm -rf dist/ .svelte-kit/ .make-timestamp*
