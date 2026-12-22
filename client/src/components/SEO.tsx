
import { Helmet } from "react-helmet-async";

type SEOProps = {
  title: string;
  description: string;
  path?: string;
  image?: string;
};

const SITE_URL = "https://mmcprintpackaging.com";
const SITE_NAME = "MMC Print & Packaging";
const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const DEFAULT_IMAGE = "/assets/mmc-social-hd.jpg";

const organizationSchema = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  description:
    "Custom print marketing, packaging, labels, displays and branded merchandise solutions.",
  email: "matt@mmcprintpackaging.com",
  telephone: "+1-626-818-2525",
};

const serviceSchema = {
  "@type": "Service",
  "@id": `${SITE_URL}/services#services`,
  name: "Custom Printing and Packaging Services",
  url: `${SITE_URL}/services`,
  provider: {
    "@id": ORGANIZATION_ID,
  },
  serviceType: [
    "Commercial Printing",
    "Print Marketing",
    "Custom Packaging",
    "Folding Cartons",
    "Labels and Sleeves",
    "Large Format Printing",
    "Signage",
    "Promotional Products",
    "Branded Merchandise",
  ],
};

export default function SEO({
  title,
  description,
  path = "/",
  image = DEFAULT_IMAGE,
}: SEOProps) {
  const url = new URL(path, SITE_URL).href;
  const imageUrl = new URL(image, SITE_URL).href;
  const imageAlt = "MMC Print & Packaging solutions";

  const structuredData =
    path === "/"
      ? {
        "@context": "https://schema.org",
        ...organizationSchema,
      }
      : path === "/services"
        ? {
          "@context": "https://schema.org",
          "@graph": [
            organizationSchema,
            serviceSchema,
          ],
        }
        : null;

  return (
    <Helmet>
      {/* Standard SEO */}
      <title>{title}</title>

      <meta name="description" content={description} />

      <link rel="canonical" href={url} />

      {/* Open Graph */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={imageAlt} />

      {/* Twitter / X */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:image:alt" content={imageAlt} />

      {/* Structured Data */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
}
