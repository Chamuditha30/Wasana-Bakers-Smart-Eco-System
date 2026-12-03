import React from "react";
import { useParams } from "react-router-dom";
import { MapPin, Phone, Clock, Store } from "lucide-react";
import CustomButton from "../../../ui/CustomButton";
import useBranch from "../../../hooks/useBranch";

export default function FindUsSection() {
  //get branch slug
  const { branchSlug } = useParams();

  //retrieve branch information
  const { branch, loading, error } = useBranch(branchSlug);

  //prepare google maps location
  const mapQuery = branch
    ? encodeURIComponent(`${branch.name}, ${branch.address}, Sri Lanka`)
    : "";

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col items-center gap-10 px-4 py-12 md:flex-row md:px-10">
      {/* left side content */}
      <div className="flex w-full flex-col gap-5 md:w-1/2">
        <p className="text-sm font-medium text-red-600">
          FIND US
        </p>

        <h2 className="text-3xl font-semibold text-gray-800">
          Visit Wasana Bakers
        </h2>

        {/* loading state */}
        {loading && (
          <p className="text-sm text-gray-500">
            Loading branch details...
          </p>
        )}

        {/* error state */}
        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        {/* branch details */}
        {branch && (
          <>
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <Store className="text-primary h-5 w-5 shrink-0" />

                <div>
                  <p className="font-semibold">Branch</p>
                  <p className="text-tertiary text-sm">
                    {branch.name}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="text-primary h-5 w-5 shrink-0" />

                <div>
                  <p className="font-semibold">Address</p>
                  <p className="text-tertiary text-sm">
                    {branch.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="text-primary h-5 w-5 shrink-0" />

                <div>
                  <p className="font-semibold">Contact</p>
                  <a
                    href={`tel:${branch.phone}`}
                    className="text-tertiary hover:text-primary text-sm"
                  >
                    {branch.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="text-primary h-5 w-5 shrink-0" />

                <div>
                  <p className="mb-2 font-semibold">
                    Opening Hours
                  </p>

                  <div className="space-y-1">
                    {Object.entries(
                      branch.openingHours || {},
                    ).map(([day, hours]) => (
                      <p
                        key={day}
                        className="text-tertiary text-sm capitalize"
                      >
                        {day}: {hours.open} - {hours.close}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* contact buttons */}
            <div className="flex flex-wrap gap-3">
              <div className="w-fit">
                <CustomButton
                  size="sm"
                  onClick={() => {
                    window.location.href = `tel:${branch.phone}`;
                  }}
                >
                  <Phone className="h-4 w-4" />
                  Call Us
                </CustomButton>
              </div>

              <div className="w-fit">
                <CustomButton
                  variant="outlined"
                  size="sm"
                  onClick={() =>
                    window.open(
                      `https://www.google.com/maps/search/?api=1&query=${mapQuery}`,
                      "_blank",
                      "noopener,noreferrer",
                    )
                  }
                >
                  <MapPin className="h-4 w-4" />
                  Get Directions
                </CustomButton>
              </div>
            </div>
          </>
        )}
      </div>

      {/* branch location map */}
      {branch && (
        <div className="h-80 w-full overflow-hidden rounded-2xl shadow-md md:h-96 md:w-1/2">
          <iframe
            title={`${branch.name} location`}
            src={`https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      )}
    </section>
  );
}
