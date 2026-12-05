import React from "react";
import { MapPin, Phone, Store } from "lucide-react";

export default function BranchDetailsSection({ branch }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      {/* heading */}
      <h2 className="text-secondary mb-5 flex items-center gap-2 text-lg font-semibold">
        <Store className="text-primary h-5 w-5" />
        Pickup Branch
      </h2>

      <div className="space-y-4">
        {/* branch name */}
        <div className="flex items-start gap-3">
          <Store className="text-tertiary h-5 w-5 shrink-0" />

          <div>
            <p className="text-xs text-gray-500">
              Branch Name
            </p>

            <p className="font-medium">
              {branch.name}
            </p>
          </div>
        </div>

        {/* branch address */}
        <div className="flex items-start gap-3">
          <MapPin className="text-tertiary h-5 w-5 shrink-0" />

          <div>
            <p className="text-xs text-gray-500">
              Address
            </p>

            <p className="font-medium">
              {branch.address}
            </p>
          </div>
        </div>

        {/* branch contact */}
        <div className="flex items-start gap-3">
          <Phone className="text-tertiary h-5 w-5 shrink-0" />

          <div>
            <p className="text-xs text-gray-500">
              Contact Number
            </p>

            <a
              href={`tel:${branch.phone}`}
              className="hover:text-primary font-medium"
            >
              {branch.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
