import React from "react";
import { Link, useParams } from "react-router-dom";
import { Phone, MapPin, Copyright } from "lucide-react";
import useBranch from "../../hooks/useBranch";

export default function Footer() {
  //get branch slug
  const { branchSlug } = useParams();

  //initialize branch path
  const branchPath = `/home/${branchSlug}`;

  //retrieve branch information
  const { branch, loading, error } = useBranch(branchSlug);

  return (
    <footer className="bg-secondary flex w-full flex-col items-center justify-center gap-8 px-4 py-10 md:px-10">
      <div className="border-tertiary grid w-full max-w-7xl grid-cols-1 gap-8 border-y py-8 md:grid-cols-3">
        {/* quick links */}
        <div className="flex flex-col gap-3">
          <p className="font-semibold text-white">
            QUICK LINKS
          </p>

          <div className="text-surface/70 flex flex-col gap-2 text-sm">
            <Link to={branchPath}>Home</Link>

            <Link to={`${branchPath}/cakes`}>
              Cake Catalogue
            </Link>

            <Link to={`${branchPath}/track-order`}>
              Track Your Order
            </Link>
          </div>
        </div>

        {/* opening hours */}
        <div className="flex flex-col gap-3">
          <p className="font-semibold text-white">
            OPENING HOURS
          </p>

          <div className="text-surface/70 space-y-1 text-sm">
            {loading && <p>Loading...</p>}

            {Object.entries(
              branch?.openingHours || {},
            ).map(([day, hours]) => (
              <p key={day} className="capitalize">
                {day}: {hours.open} - {hours.close}
              </p>
            ))}
          </div>
        </div>

        {/* contact details */}
        <div className="flex flex-col gap-3">
          <p className="font-semibold text-white">
            CONTACT
          </p>

          {error && (
            <p className="text-surface/70 text-sm">
              Branch details unavailable.
            </p>
          )}

          {branch && (
            <div className="text-surface/70 flex flex-col gap-3 text-sm">
              <p className="font-medium">
                {branch.name}
              </p>

              <a
                href={`tel:${branch.phone}`}
                className="flex items-start gap-2"
              >
                <Phone className="h-5 w-5 shrink-0 text-red-600" />
                {branch.phone}
              </a>

              <p className="flex items-start gap-2">
                <MapPin className="h-5 w-5 shrink-0 text-red-600" />
                {branch.address}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* copyright */}
      <p className="text-surface/70 flex items-center gap-2 text-center text-sm">
        <Copyright className="h-4 w-4 shrink-0" />
        {new Date().getFullYear()} Horana Wasana Bakers.
        All rights reserved.
      </p>
    </footer>
  );
}
