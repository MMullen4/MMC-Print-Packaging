import test from "node:test";
import assert from "node:assert/strict";

import {
    classifyContact,
    isProjectCategory,
} from "../src/contactClassification.js";

const aiPitch = `
  AI labs building robots are paying businesses
  for first-person video of their people at work
  like packaging and labeling.
  The rate is $10 per accepted hour.
`;

const softwarePitch = `
  Discover new customers and job opportunities.
  Our system monitors your chosen websites.
  Plans start at $20/month.
  Try it free for 7 days.
`;

test("November 26 AI solicitation is flagged", () => {
    assert.equal(
        classifyContact("general", aiPitch).type,
        "REVIEW"
    );
});

test("November 28 pitch disguised as packaging", () => {
    assert.equal(
        classifyContact("packaging", aiPitch).type,
        "REVIEW"
    );
});

test("December 9 software solicitation is flagged", () => {
    assert.equal(
        classifyContact("general", softwarePitch).type,
        "REVIEW"
    );
});

test("Folding-carton customer remains a project lead", () => {
    assert.equal(
        classifyContact(
            "packaging",
            "Need a quote for 5,000 folding cartons."
        ).type,
        "PROJECT"
    );
});

test("Legitimate AI hardware packaging is accepted", () => {
    assert.equal(
        classifyContact(
            "packaging",
            "We need packaging for our new AI robotics product."
        ).type,
        "PROJECT"
    );
});

test("Print marketing customer is not flagged", () => {
    assert.equal(
        classifyContact(
            "print",
            "We want direct mail to discover new customers."
        ).type,
        "PROJECT"
    );
});

test("Legitimate trade supplier remains a supplier", () => {
    assert.equal(
        classifyContact(
            "supplier",
            "We offer trade-only printing and blind shipping."
        ).type,
        "SUPPLIER"
    );
});

test("Uncertain customer remains a general inquiry", () => {
    assert.equal(
        classifyContact(
            "general",
            "Can you help me with a new project?"
        ).type,
        "GENERAL"
    );
});

test("Self-identified salesperson is classified", () => {
    assert.equal(
        classifyContact(
            "sales",
            "We offer website development services."
        ).type,
        "SALES"
    );
});

test("Invalid categories are rejected", () => {
    for (const value of [
        "",
        "unknown",
        "constructor",
        "__proto__",
        null,
        42,
        [],
    ]) {
        assert.equal(isProjectCategory(value), false);
    }
});

test("Subject uses controlled category text", () => {
    assert.equal(
        classifyContact(
            "packaging",
            "Please quote our packaging project."
        ).subject,
        "MMC Website | PROJECT | Packaging"
    );
});
