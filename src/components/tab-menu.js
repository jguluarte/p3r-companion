const sumWidths = (tabs) => tabs.reduce((sum, { width }) => sum + width, 0);

export function findMenuTabs({ tabs, currentTab, navWidth, hamburgerWidth }) {
    if (sumWidths(tabs) <= navWidth) return [];

    const currentWidth = currentTab?.width ?? 0;
    const widthForOthers = navWidth - hamburgerWidth - currentWidth;

    const otherTabs = tabs.filter((tab) => tab !== currentTab);
    const menuTabs = [];

    while (otherTabs.length > 0 && sumWidths(otherTabs) > widthForOthers) {
        menuTabs.unshift(otherTabs.pop());
    }

    return menuTabs;
}
