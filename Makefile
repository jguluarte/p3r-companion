.PHONY: legacy-build legacy-unit legacy-integration-test npm lint clean

legacy-build:
	python3 legacy/build.py

legacy-unit: npm
	legacy/tests/node_modules/.bin/vitest run --config .config/vitest.config.js

legacy-integration-test: legacy-build
	playwright test legacy/tests/*.test.js --fully-parallel --output legacy/dist/test-results

npm: .make-timestamp.npm
.make-timestamp.npm: legacy/tests/package.json legacy/tests/package-lock.json
	npm --prefix legacy/tests install --silent
	@touch $@

lint:
	yamllint --strict .
	prettier --check .
	editorconfig-checker

clean:
	-rm -rf legacy/dist/ .make-timestamp*
