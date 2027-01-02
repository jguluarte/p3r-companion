import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import Stepper from "@components/Stepper.svelte";

const renderStrength = (value) =>
    render(Stepper, { props: { label: "strength", min: 8, max: 99, value } });

const getStrength = () => screen.getByRole("textbox", { name: "strength" });
const getLower = () => screen.getByRole("button", { name: "Lower strength" });
const getRaise = () => screen.getByRole("button", { name: "Raise strength" });

const enter = (value) => fireEvent.change(getStrength(), { target: { value } });

afterEach(cleanup);

describe("a stepper's number", () => {
    test("goes up by one", async () => {
        renderStrength(12);

        await fireEvent.click(getRaise());

        expect(getStrength().value).toBe("13");
    });

    test("goes down by one", async () => {
        renderStrength(12);

        await fireEvent.click(getLower());

        expect(getStrength().value).toBe("11");
    });

    test("stops at the smallest", () => {
        renderStrength(8);

        expect(getLower().disabled).toBe(true);
        expect(getRaise().disabled).toBe(false);
    });

    test("stops at the largest", () => {
        renderStrength(99);

        expect(getLower().disabled).toBe(false);
        expect(getRaise().disabled).toBe(true);
    });
});

describe("a stepper's number, typed", () => {
    test("is selected when it's pressed", async () => {
        renderStrength(12);

        await fireEvent.click(getStrength());

        expect(getStrength().selectionStart).toBe(0);
        expect(getStrength().selectionEnd).toBe(2);
    });

    test("is the number entered", async () => {
        renderStrength(12);

        await enter("30");
        await fireEvent.click(getRaise());

        expect(getStrength().value).toBe("31");
    });

    test("is the smallest for a number under it", async () => {
        renderStrength(12);

        await enter("1");

        expect(getStrength().value).toBe("8");
    });

    test("is the largest for a number over it", async () => {
        renderStrength(12);

        await enter("120");

        expect(getStrength().value).toBe("99");
    });

    test("stays as it was with no number entered", async () => {
        renderStrength(12);

        await enter("");

        expect(getStrength().value).toBe("12");
    });
});
