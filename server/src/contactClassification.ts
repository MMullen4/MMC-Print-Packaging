export const categories = {
  packaging: "Packaging",
  print: "Print Marketing",
  labels: "Labels & Specialty Printing",
  displays: "Displays & Large Format",
  promotional: "Promotional Products",
  general: "General Inquiry",
  supplier: "Business Partnership",
  sales: "Sales Solicitation",
} as const;

export type ProjectCategory = keyof typeof categories;

export function isProjectCategory(
  value: unknown
): value is ProjectCategory {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(categories, value)
  );
}

// Require business-level intent and a recipient-specific fit, or a direct
// investment/acquisition offer. Financial vocabulary alone is not enough:
// investors and financial firms can also be genuine print customers.
function isInvestmentPitch(text: string): boolean {
  const businessBacking =
    /\b(?:back(?:s|ing)?|invest(?:s|ing)? in|acquir(?:e|es|ing)|buy(?:s|ing)?|fund(?:s|ing)?) (?:[a-z-]+ ){0,3}(?:businesses|companies)\b/.test(text);
  const recipientFit =
    /\b(?:businesses|companies) like yours\b|\byours (?:(?:looks?|looked|seems?|seemed) like|(?:might|could|would) be) (?:a |the )?(?:good |great |potential |strong )?fit\b/.test(text);

  // A boundary after the target prevents "buy your business cards" and
  // "purchase your company's packaging" from being treated as acquisitions.
  const directBusinessOffer =
    /\b(?:invest(?:s|ing)? in|back(?:s|ing)?|acquir(?:e|es|ing)|buy(?:s|ing)?|purchas(?:e|es|ing)|sell(?:ing)?) (?:a stake in )?your (?:business|company|firm)(?=$|[.,?!;:]| (?:and|or|if|to|for|at|in|as|this|next)\b)/.test(text) ||
    /\b(?:acquisition|purchase|sale) of your (?:business|company|firm)(?=$|[.,?!;:]| (?:and|or|if|to|for|at|in|as|this|next)\b)/.test(text);

  return directBusinessOffer || (businessBacking && recipientFit);
}

// A customer-availability question is not a solicitation by itself.
// Require an offer of sales/marketing services directed at MMC, or both
// the opener and a separate seller offer plus a pitch-specific next step.
function isDisguisedSalesPitch(text: string): boolean {
  const availabilityOpener =
    /\b(?:taking on|accepting|looking for|open to) (?:any )?(?:new|more) (?:clients|customers)\b/.test(text);
  const marketingOffer =
    /\b(?:qualified leads|lead[ -]generation|(?:generate|deliver) (?:more |new )?leads|(?:book|schedule) (?:more |qualified |sales )?(?:appointments|meetings)|rank(?:ing)? higher on google|seo|search engine optimi[sz]ation|website (?:design|redesign|development)|cold email|(?:get|gain|attract|land|win|find) (?:\d+ )?(?:more|new) (?:clients|customers)|(?:send|bring|get) you (?:more|new) (?:clients|customers|leads))\b/.test(text);
  const directedOffer =
    /\b(?:we|i|our (?:team|agency|company|platform|software)) (?:(?:can|could|will|would like to) )?(?:helps? (?:you|your (?:business|company)|(?:businesses|companies) like yours)|(?:send|deliver|bring|get|offer|provide) you)\b/.test(text) ||
    /\b(?:we|i) (?:offer|provide|sell) [^.!?]{1,100}\bto (?:you|(?:businesses|companies) like yours)\b/.test(text);
  const genericSellerOffer =
    /\b(?:we|i|our (?:team|agency|company|platform|software)) (?:(?:can|could|will) )?(?:helps?|offer|provide|speciali[sz]e in|deliver|generate)\b/.test(text);
  const pitchNextStep =
    /\b(?:open to (?:a )?(?:quick|short|brief) (?:call|chat)|(?:can|may) i send (?:you )?(?:more )?(?:details|information)|would you like (?:to see|a demo)|(?:free|no-obligation) (?:demo|audit|trial))\b/.test(text);

  return marketingOffer && (
    directedOffer || (availabilityOpener && genericSellerOffer && pitchNextStep)
  );
}

export function classifyContact(
  category: ProjectCategory,
  message: string
) {
  const text = message.toLowerCase().replace(/\s+/g, " ");

  const aiVideoPitch =
    text.includes("first-person video") &&
    (
      text.includes("ai labs") ||
      text.includes("building robots")
    ) &&
    (
      text.includes("accepted hour") ||
      text.includes("light headset")
    );

  const leadGenerationPitch =
    (
      text.includes("discover new customers") ||
      text.includes("discover potential customers")
    ) &&
    (
      text.includes("try it free") ||
      text.includes("plans start at")
    ) &&
    (
      text.includes("monitors your chosen websites") ||
      text.includes("monitor up to")
    );

  if (category === "sales") {
    return {
      type: "SALES",
      reason: "Self-identified sales inquiry",
      subject: "MMC Website | SALES | Sales Solicitation",
    };
  }

  const reviewReason = aiVideoPitch
    ? "AI video solicitation pattern"
    : leadGenerationPitch
      ? "Lead-generation solicitation pattern"
      : isInvestmentPitch(text)
        ? "Potential investment or acquisition solicitation"
        : isDisguisedSalesPitch(text)
          ? "Potential disguised sales solicitation"
          : null;

  if (reviewReason) {
    return {
      type: "REVIEW",
      reason: reviewReason,
      subject: "MMC Website | REVIEW | Suspected Solicitation",
    };
  }

  const type =
    category === "supplier"
      ? "SUPPLIER"
      : category === "general"
        ? "GENERAL"
        : "PROJECT";

  return {
    type,
    reason: "No known solicitation pattern",
    subject: `MMC Website | ${type} | ${categories[category]}`,
  };
}
