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

  if (aiVideoPitch || leadGenerationPitch) {
    return {
      type: "REVIEW",
      reason: aiVideoPitch
        ? "AI video solicitation pattern"
        : "Lead-generation solicitation pattern",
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
