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


// Reproduce the December 21 message pattern without personal details.
const investmentInquiry =
    "Are you guys still taking on new clients right now?\r\n\r\n" +
    "P.S. Asking because my uncle backs local businesses and yours looked like a fit.";

test("December 21 investment-style inquiry is sent for review", () => {
    assert.deepEqual(classifyContact("general", investmentInquiry), {
        type: "REVIEW",
        reason: "Potential investment or acquisition solicitation",
        subject: "MMC Website | REVIEW | Suspected Solicitation",
    });
});

test("Investment pattern still flags a misleading project category", () => {
    assert.equal(classifyContact("packaging", investmentInquiry).type, "REVIEW");
});

test("Investment pattern is insensitive to case and whitespace", () => {
    assert.equal(
        classifyContact("general", investmentInquiry.toUpperCase().replace(/ /g, " \n\t ")).type,
        "REVIEW"
    );
});

test("Targeted investment and acquisition offers are flagged", () => {
    for (const message of [
        "We are interested in investing in your company.",
        "Our firm is looking to acquire businesses like yours.",
        "My uncle invests in small businesses and thought yours might be a good fit.",
        "Would you consider selling your business?",
        "We would like to discuss the acquisition of your company.",
    ]) {
        const result = classifyContact("general", message);
        assert.equal(result.type, "REVIEW", message);
        assert.equal(result.reason, "Potential investment or acquisition solicitation");
    }
});

test("Customer availability question alone remains GENERAL", () => {
    assert.equal(
        classifyContact("general", "Are you guys still taking on new clients right now?").type,
        "GENERAL"
    );
});

test("Customer asking about availability and requesting cartons remains PROJECT", () => {
    assert.equal(
        classifyContact("packaging", "Are you accepting new clients? We need a quote for 2,500 folding cartons.").type,
        "PROJECT"
    );
});

test("Financial-sector customers and investment-related print projects are preserved", () => {
    for (const message of [
        "Our firm invests in local businesses and needs 500 printed investor brochures.",
        "We need labels for an investment firm's welcome kits.",
        "My uncle backs local businesses and we need a quote on printed folders.",
        "Can we buy your business cards in quantities of 500?",
        "We would like to purchase your company's packaging services.",
        "We are acquiring companies and need printed marketing materials.",
    ]) {
        assert.equal(classifyContact("print", message).type, "PROJECT", message);
    }
});

test("New-client opener plus directed lead generation is a disguised sales pitch", () => {
    assert.deepEqual(
        classifyContact("general", "Are you taking on new clients? We can help you generate qualified leads."),
        {
            type: "REVIEW",
            reason: "Potential disguised sales solicitation",
            subject: "MMC Website | REVIEW | Suspected Solicitation",
        }
    );
});

test("Directed marketing offers are flagged even in a project or supplier category", () => {
    for (const [category, message] of [
        ["packaging", "We can help your business rank higher on Google."],
        ["supplier", "We offer SEO services to businesses like yours."],
        ["general", "I can send you more clients."],
        ["general", "I can help you land 10 new clients per month."],
    ] as const) {
        const result = classifyContact(category, message);
        assert.equal(result.type, "REVIEW", message);
        assert.equal(result.reason, "Potential disguised sales solicitation");
    }
});

test("Indirect pitch needs customer opener, seller offer and sales next step", () => {
    assert.equal(
        classifyContact("general", "Are you accepting new customers? We help businesses generate leads. Open to a quick call?").type,
        "REVIEW"
    );
    assert.equal(
        classifyContact("general", "We help businesses generate leads and need printing.").type,
        "GENERAL"
    );
});

test("Marketing agency customers are not flagged just for mentioning SEO or leads", () => {
    for (const message of [
        "Are you accepting new clients? We offer SEO services and need business cards.",
        "We help businesses generate leads and need 1,000 direct mail postcards.",
        "Can you help us generate more leads with a printed mailer?",
        "We are looking for new clients and need flyers for our campaign.",
    ]) {
        assert.equal(classifyContact("print", message).type, "PROJECT", message);
    }
});

test("Supplier and explicit sales routes preserve their existing classifications", () => {
    assert.equal(
        classifyContact("supplier", "We offer trade-only printing to businesses like yours.").type,
        "SUPPLIER"
    );
    assert.equal(classifyContact("sales", investmentInquiry).type, "SALES");
    assert.equal(
        classifyContact("sales", "We can help you generate qualified leads.").type,
        "SALES"
    );
});
