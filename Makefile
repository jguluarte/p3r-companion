.PHONY: npm lint clean

legacy-%:
	$(MAKE) -C legacy $*

npm: legacy-npm

lint:
	yamllint --strict .
	prettier --check .
	editorconfig-checker

clean: legacy-clean
	-rm -rf .make-timestamp*
