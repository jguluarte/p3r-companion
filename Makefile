.PHONY: build start storybook unit npm lint lint-css clean

legacy-%:
	$(MAKE) -C legacy $*

build: npm
	npx vite build --config .config/vite.config.js

start: npm
	npx vite --config .config/vite.config.js --port 8000 --host

storybook: npm
	npx storybook dev -c .config/storybook -p 6006 --host 0.0.0.0 --no-open

unit: npm
	npx vitest run --config .config/vitest.config.js

npm: legacy-npm .make-timestamp.npm
.make-timestamp.npm: package.json package-lock.json
	npm install --silent
	@touch $@

lint: lint-css
	yamllint --strict .
	prettier --check .
	editorconfig-checker

lint-css: npm
	npx stylelint --config .config/stylelintrc.json src/css/

clean: legacy-clean
	-rm -rf dist/ .svelte-kit/ .make-timestamp*
