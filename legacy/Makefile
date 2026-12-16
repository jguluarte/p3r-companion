.PHONY: build unit integration-test npm clean

build:
	python3 build.py

unit: npm
	tests/node_modules/.bin/vitest run --config vitest.config.js

integration-test: build
	playwright test tests/*.test.js --fully-parallel --output dist/test-results

npm: .make-timestamp.npm
.make-timestamp.npm: tests/package.json tests/package-lock.json
	npm --prefix tests install --silent
	@touch $@

clean:
	-rm -rf dist/ .make-timestamp*
