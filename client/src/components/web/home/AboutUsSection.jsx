import React from "react";
import CustomButton from "../../../ui/CustomButton";
import aboutUsImage from "../../../images/aboutUs.jpeg";
import { useNavigate, useParams } from "react-router-dom";

export default function AboutUsSection() {
  const navigate = useNavigate();
  const { branchSlug } = useParams();

  return (
    <section className="flex flex-col items-center justify-between gap-10 bg-white px-4 py-12 md:flex-row md:px-10 md:py-20">
      {/* left side content */}
      <div className="flex h-full w-full items-center justify-center rounded-2xl md:h-96 md:w-1/2">
        <img
          src={aboutUsImage}
          alt="Wasana Bakers"
          className="h-full w-full rounded-2xl object-cover shadow-md"
        />
      </div>

      {/* right side content */}
      <div className="flex w-full flex-col gap-2 bg-white px-4 py-12 md:w-1/2 md:px-10 md:py-10">
        {/* Section label */}
        <p className="text-sm font-medium text-red-600">OUR STORY</p>

        {/* Heading */}
        <h2 className="text-2xl font-semibold text-gray-800">
          About Wasana Bakers
        </h2>

        {/* Description */}
        <p className="text-tertiary text-sm font-medium md:text-sm">
          The seed of Horana Wasana Bakery was planted by Mr. Dayananda Bobuwala
          and his wife Mrs. Anusha Wijayanthi Perera. In the search for a name
          for this new bakery, he wanted to add the name of the city Horana,
          which has a strong connection since his childhood. The foundation of
          Wasana Bakers was laid in 1995 when the current owner and his wife
          established it in Ratiyala, Govinna in Western Province.{" "}
        </p>

        {/* View All Cakes Button */}
        <div className="mt-6 w-fit">
          <CustomButton
            variant="outlined"
            size="sm"
            onClick={() => navigate(`/home/${branchSlug}/cakes`)}
          >
            Our Products
          </CustomButton>
        </div>
      </div>
    </section>
  );
}
