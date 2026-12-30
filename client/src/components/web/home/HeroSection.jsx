import React from "react";
import CustomButton from "../../../ui/CustomButton";
import sample1 from "../../../images/sample1.webp";
import sample2 from "../../../images/sample2.webp";
import sample3 from "../../../images/sample3.webp";
import sample4 from "../../../images/sample4.webp";
import sample5 from "../../../images/sample5.webp";
import Carousel from "../../../ui/Carousel";
import { useNavigate, useParams } from "react-router-dom";
import useBranch from "../../../hooks/useBranch";

//initialize hero images
const images = [
  { url: sample1, publicId: "sample1", alt: "Featured cake 1" },
  { url: sample2, publicId: "sample2", alt: "Featured cake 2" },
  { url: sample3, publicId: "sample3", alt: "Featured cake 3" },
  { url: sample4, publicId: "sample4", alt: "Featured cake 4" },
  { url: sample5, publicId: "sample5", alt: "Featured cake 5" },
];

export default function HeroSection() {
  const navigate = useNavigate();
  const { branchSlug } = useParams();
  const branchPath = `/home/${branchSlug}`;
  const { branch } = useBranch(branchSlug);

  return (
    <section className="flex flex-col items-center justify-between gap-10 px-4 py-12 md:flex-row md:px-10 md:py-20">
      {/* left side content */}
      <div className="flex w-full flex-col gap-6 md:w-1/2">
        {/* Branch name */}
        {branch && (
          <div className="w-fit rounded-full border border-red-600 bg-red-100 px-3 py-1">
            <p className="text-sm font-medium text-red-600">{branch.name}</p>
          </div>
        )}

        {/* Heading */}
        <h1 className="text-4xl leading-tight font-bold text-gray-900 md:text-5xl">
          Freshly Baked for Every{" "}
          <span className="text-red-700">Special Moment</span>
        </h1>

        {/* Description */}
        <p className="max-w-xl text-lg leading-relaxed text-gray-600">
          Explore our handcrafted cakes and place your order for convenient
          pickup at {branch?.name || "our bakery"}. Made with love, ready when
          you are.
        </p>

        {/* buttons */}
        <div className="flex flex-wrap gap-3">
          <div className="w-fit">
            <CustomButton
              size="md"
              onClick={() => navigate(`${branchPath}/cakes`)}
            >
              Order Now
            </CustomButton>
          </div>

          <div className="w-fit">
            <CustomButton
              variant="outlined"
              size="md"
              onClick={() => navigate(`${branchPath}/cakes`)}
            >
              View Cakes
            </CustomButton>
          </div>
        </div>
      </div>

      {/* right side content */}
      <div className="w-full min-w-0 overflow-hidden rounded-2xl md:w-1/2">
        <Carousel images={images} />
      </div>
    </section>
  );
}
