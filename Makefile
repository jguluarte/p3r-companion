.PHONY: build unit integration-test npm lint clean

build:
	python3 build.py

unit: npm
	tests/node_modules/.bin/vitest run --config .config/vitest.config.js

integration-test: build
	playwright test tests/*.test.js --fully-parallel --output dist/test-results

npm: .make-timestamp.npm
.make-timestamp.npm: tests/package.json tests/package-lock.json
	npm --prefix tests install --silent
	@touch $@

lint:
	yamllint --strict .
	prettier --check .
	editorconfig-checker

clean:
	-rm -rf dist/ .make-timestamp*
