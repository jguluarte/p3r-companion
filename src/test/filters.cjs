exports.openFilters = (page) =>
    page.getByRole("button", { name: "Search" }).click();

exports.closeFilters = (page) =>
    page.getByRole("button", { name: "Close" }).click();
