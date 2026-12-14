import { Link } from "react-router-dom";

export default function ProjectCTA() {
  return (
    <section className="mt-16 bg-[#164E63]/75 backdrop-blur-sm text-white rounded-xl shadow-lg px-6 py-10 text-center">
      <h2 className="text-3xl font-bold mb-4">
        Have a Project in Mind?
      </h2>

      <p className="text-white/90 max-w-2xl mx-auto mb-7">
        Whether you need custom packaging, labels, marketing materials, displays
        or promotional products, we'll help you find the right solution for your
        brand.
      </p>

      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <Link
          to="/contact"
          className="
            bg-teal-600
            text-white
            border-2 border-teal-600
            px-6 py-3
            rounded-lg
            font-semibold
            hover:bg-teal-700
            hover:border-teal-700
            transition
          "
        >
          Discuss Your Project
        </Link>

        <a
          href="/catalogs/mmc-print-packaging-catalog.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="
            border-2 border-white
            text-white
            px-6 py-3
            rounded-lg
            font-semibold
            hover:bg-white
            hover:text-[#164E63]
            transition
          "
        >
          View Our Catalog
        </a>
      </div>
    </section>
  );
}
