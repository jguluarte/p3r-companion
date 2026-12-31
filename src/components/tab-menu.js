const sumWidths = (tabs) => tabs.reduce((sum, { width }) => sum + width, 0);

export function findMenuTabs({ tabs, currentTab, navWidth, hamburgerWidth }) {
    if (sumWidths(tabs) <= navWidth) return [];

    const otherTabs = tabs.filter((tab) => tab !== currentTab);
    const currentWidth = currentTab?.width ?? 0;
    const widthForOthers = navWidth - hamburgerWidth - currentWidth;

    const isOutOfRoom = (_, index) =>
        sumWidths(otherTabs.slice(0, index + 1)) > widthForOthers;

    return otherTabs.slice(otherTabs.findIndex(isOutOfRoom));
}
