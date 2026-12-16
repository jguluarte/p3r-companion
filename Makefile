.PHONY: build start unit npm lint clean

build: npm
	npx vite build --config .config/vite.config.js

start: npm
	npx vite --config .config/vite.config.js --port 8000 --host

unit: npm
	npx vitest run --config .config/vitest.config.js

npm: .make-timestamp.npm
.make-timestamp.npm: package.json package-lock.json
	npm install --silent
	@touch $@

lint:
	yamllint --strict .
	prettier --check .
	editorconfig-checker

clean:
	-rm -rf dist/ legacy/dist/ .make-timestamp*

.PHONY: legacy-build legacy-unit legacy-integration-test

legacy-build:
	python3 legacy/build.py

legacy-unit: npm
	npx vitest run --config legacy/vitest.config.js

legacy-integration-test: legacy-build
	playwright test legacy/tests/*.test.js --fully-parallel --output legacy/dist/test-results
