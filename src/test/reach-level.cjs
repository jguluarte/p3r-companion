exports.reachLevel = (page, level) => {
    const raise = page.getByRole("button", { name: "Raise your level" });

    return raise.click({ clickCount: level - 1 });
};
