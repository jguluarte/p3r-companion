
.PHONY: build test test-startup deploy npm lint clean

build:
	python3 build.py

# the checks drive the built page, so build first
test: build npm
	node tests/run.js

test-startup: build npm
	node --test tests/startup.test.js

deploy: build test-startup
	@echo "dist/index.html is ready to publish as a new version of the artifact"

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
