.PHONY: build start storybook npm lint lint-css lint-js clean
.PHONY: test test-unit test-integration test-story test-story-with-gh-report

build: npm
	npx vite build --config .config/vite.config.js

start: npm
	npx vite --config .config/vite.config.js --port 8000 --host

storybook: npm
	npx storybook dev -c .config/storybook -p 6006 --host 0.0.0.0 --no-open

test: test-unit
	$(MAKE) -j2 --keep-going --output-sync test-integration test-story

test-unit: npm
	npx vitest run --config .config/vitest.config.js

test-integration: build
	playwright test --config .config/playwright.config.cjs

test-story: npm
	npx vitest run --config .config/vitest.storybook.config.js

SHA = $(shell git rev-parse HEAD)

test-story-with-gh-report:
	@gh api repos/jguluarte/p3r-companion/commits/$(SHA) --silent 2>/dev/null \
		|| (echo "$(SHA) is not on GitHub: push it first"; exit 1)
	$(MAKE) test-story
	gh api repos/jguluarte/p3r-companion/statuses/$(SHA) --silent \
		-f state=success -f context=test-story \
		-f description="Story tests passed on a Mac"

npm: .make-timestamp.npm
.make-timestamp.npm: package.json package-lock.json
	npm install --silent
	@touch $@

lint: lint-css lint-js
	yamllint --strict .
	prettier --check .
	editorconfig-checker

lint-css: npm
	npx stylelint --config .config/stylelintrc.json src/css/

lint-js: npm
	npx eslint --config .config/eslint.config.js src/ .config/

clean:
	-rm -rf dist/ .svelte-kit/ .make-timestamp*
