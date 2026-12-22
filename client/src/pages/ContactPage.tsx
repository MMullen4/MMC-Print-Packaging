import { useState } from "react";
import SEO from "../components/SEO";

const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(
  /\/+$/,
  ""
);

const initialForm = {
  name: "",
  email: "",
  message: "",
  website: "",
  category: "",
};

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);

  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement |
      HTMLTextAreaElement |
      HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm(previous => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");

    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error("Failed to send message");
      }

      setStatus("success");
      setForm(initialForm);

    } catch (err) {
      console.error("Error sending contact form:", err);
      setStatus("error");
    }
  };

  return (
    <div className="relative px-4 py-8 sm:p-8 max-w-xl mx-auto">

      <SEO
        title="Request a Printing or Packaging Consultation | MMC"
        description="Contact MMC Print & Packaging to discuss your custom packaging, commercial printing, labels, displays or branded merchandise project."
        path="/contact"
      />

      <div
        className="fixed inset-0 bg-cover bg-center opacity-20 -z-10"
        style={{
          backgroundImage: "url('/assets/specialty packaging.avif')",
        }}
      />

      <img
        src="/assets/Direct Mail2.avif"
        alt="Direct Mail Example"
        className="w-full mb-6 rounded-lg shadow-lg"
      />

      <h1 className="text-2xl sm:text-3xl font-semibold mb-3 text-center">
        Start Your Next Project
      </h1>

      <p className="text-center text-gray-600 mb-6">
        Tell us a little about your project. We'll help you
        find the right print or packaging solution.
      </p>

      <div className="mb-6 text-center space-y-2">
        <p className="text-base sm:text-lg">
          <span className="font-semibold">Email:</span>{" "}
          <a
            href="mailto:matt@mmcprintpackaging.com"
            className="text-blue-600 hover:underline"
          >
            matt@mmcprintpackaging.com
          </a>
        </p>

        <p className="text-base sm:text-lg">
          <span className="font-semibold">Phone:</span>{" "}
          <a
            href="tel:+16268182525"
            className="text-blue-600 hover:underline"
          >
            (626) 818-2525
          </a>
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 bg-[#164E63]/75 backdrop-blur-sm
             p-5 sm:p-6 rounded-xl shadow-lg text-white"
      >

        {/* Honeypot field */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "-9999px",
            width: "1px",
            height: "1px",
            overflow: "hidden",
          }}
        >
          <label htmlFor="website">Website</label>

          <input
            type="text"
            id="website"
            name="website"
            value={form.website}
            onChange={handleChange}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {/* Name */}
        <div>
          <label
            htmlFor="name"
            className="block font-medium mb-1"
          >
            Name
          </label>

          <input
            id="name"
            name="name"
            type="text"
            placeholder="Your name"
            className="w-full border p-3 rounded text-base bg-white/95 text-gray-900"
            required
            maxLength={120}
            autoComplete="name"
            onChange={handleChange}
            value={form.name}
          />
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="block font-medium mb-1"
          >
            Email
          </label>

          <input
            id="email"
            name="email"
            type="email"
            placeholder="Your email address"
            className="w-full border p-3 rounded text-base bg-white/95 text-gray-900"
            required
            maxLength={254}
            autoComplete="email"
            onChange={handleChange}
            value={form.email}
          />
        </div>

        {/* Project Category */}
        <div>
          <label
            htmlFor="category"
            className="block font-medium mb-1"
          >
            How can we help you?
          </label>

          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            required
            className="w-full border p-3 rounded text-base bg-white/95 text-gray-900"
          >
            <option value="" disabled>
              Select an inquiry type
            </option>

            <option value="packaging">
              Structural & Folding-Carton Packaging
            </option>

            <option value="print">
              Print Marketing & Direct Mail
            </option>

            <option value="labels">
              Labels & Specialty Printing
            </option>

            <option value="displays">
              Displays & Large-Format Graphics
            </option>

            <option value="promotional">
              Promotional Products
            </option>

            <option value="general">
              General Inquiry / Not Sure Yet
            </option>

            <option value="supplier">
              Supplier / Business Partnership
            </option>

            <option value="sales">
              Sales / Services Solicitation
            </option>
          </select>
        </div>

        {/* Message */}
        <div>
          <label
            htmlFor="message"
            className="block font-medium mb-1 bg-gray"
          >
            {form.category === "supplier"
              ? "Tell us about your capabilities"
              : form.category === "sales"
                ? "Describe your product or service"
                : " Tell us about your project"}
          </label>

          <textarea
            id="message"
            name="message"
            placeholder={
              form.category === "supplier"
                ? "Production capabilities, equipment and trade services..."
                : form.category === "sales"
                  ? "Describe your offering..."
                  : "Project description, estimated quantities, timing or questions..."
            }
            className="w-full border p-3 rounded text-base h-40 bg-white/95 text-gray-900"
            required
            minLength={10}
            maxLength={5000}
            onChange={handleChange}
            value={form.message}
          />
        </div>

        <p className="text-sm text-gray-200">
          For supplier and sales inquiries, please select
          the appropriate inquiry type above.
        </p>

        <button
          type="submit"
          className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700
           text-white px-6 py-3 rounded text-base
           transition disabled:opacity-50"
          disabled={status === "loading"}
        >
          {status === "loading"
            ? "Sending..."
            : "Send Message"}
        </button>
      </form>

      <div aria-live="polite">
        {status === "success" && (
          <p className="text-green-600 mt-4">
            Thanks! We'll be in touch.
          </p>
        )}

        {status === "error" && (
          <p className="text-red-600 mt-4">
            Something went wrong. Please try again.
          </p>
        )}
      </div>
    </div>
  );
}
