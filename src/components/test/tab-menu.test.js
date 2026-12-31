import { describe, expect, test } from "vitest";

import { findMenuTabs } from "@components/tab-menu.js";

const schedule = { name: "Schedule", width: 100 };
const personas = { name: "Personas", width: 100 };
const party = { name: "Party", width: 60 };
const social = { name: "Social", width: 60 };
const skills = { name: "Skills", width: 60 };

const tabs = [schedule, personas, party, social, skills];
const everyTabWidth = 380;

const hamburgerWidth = 40;
const threeTabsWidth = 260;

describe("with room for every tab", () => {
    const navWidth = everyTabWidth;

    test("the menu is empty", () => {
        const currentTab = schedule;
        const widths = { navWidth, hamburgerWidth };

        expect(findMenuTabs({ tabs, currentTab, ...widths })).toEqual([]);
    });
});

describe("with room for every tab but not the hamburger too", () => {
    const navWidth = everyTabWidth - 1;

    test("the last tab is in the menu", () => {
        const currentTab = schedule;
        const widths = { navWidth, hamburgerWidth };

        expect(findMenuTabs({ tabs, currentTab, ...widths })).toEqual([skills]);
    });
});

describe("with room for three tabs and the hamburger", () => {
    const navWidth = threeTabsWidth + hamburgerWidth;

    const findMenuTabsOn = (currentTab) =>
        findMenuTabs({ tabs, currentTab, navWidth, hamburgerWidth });

    test("Schedule leaves the last two in the menu", () => {
        expect(findMenuTabsOn(schedule)).toEqual([social, skills]);
    });

    test("Personas leaves the last two in the menu", () => {
        expect(findMenuTabsOn(personas)).toEqual([social, skills]);
    });

    test("Party leaves the last two in the menu", () => {
        expect(findMenuTabsOn(party)).toEqual([social, skills]);
    });

    test("Social pushes Party to the top of the menu", () => {
        expect(findMenuTabsOn(social)).toEqual([party, skills]);
    });

    test("Skills pushes Party to the top of the menu", () => {
        expect(findMenuTabsOn(skills)).toEqual([party, social]);
    });

    test("a page with no tab leaves the last two in the menu", () => {
        expect(findMenuTabsOn(undefined)).toEqual([social, skills]);
    });

    test("a wide current tab pushes out as many as it needs", () => {
        const wideSocial = { name: "Social", width: 70 };

        const menuTabs = findMenuTabs({
            tabs: [schedule, personas, party, wideSocial, skills],
            currentTab: wideSocial,
            navWidth,
            hamburgerWidth,
        });

        expect(menuTabs).toEqual([personas, party, skills]);
    });
});
