
.PHONY: build test integration-test npm lint clean

build:
	python3 build.py

# the checks drive the built page, so build first
test: build npm
	node tests/run.js

integration-test: build npm
	PLAYWRIGHT_BROWSERS_PATH=$(DEVBOX_PACKAGES_DIR) node --test tests/startup.test.js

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
