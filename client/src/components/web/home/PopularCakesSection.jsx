import React from "react";
import CustomButton from "../../../ui/CustomButton";
import PublicCakeCard from "../../../ui/PublicCakeCard";
import { sampleCakes } from "../../../data/sampleCakes";
import { useNavigate, useParams } from "react-router-dom";

export default function PopularCakesSection() {
  //initialize navigation
  const navigate = useNavigate();

  //get branch slug from params
  const { branchSlug } = useParams();
  return (
    <div className="flex w-full flex-col items-center gap-2 bg-white px-4 py-12 md:px-10 md:py-10">
      {/* Section label */}
      <p className="text-sm font-medium text-red-600">OUR SPECIALTIES</p>

      {/* Heading */}
      <h2 className="text-center text-3xl font-semibold text-gray-800">
        Popular Cakes
      </h2>

      {/* Description */}
      <p className="text-tertiary text-sm font-medium md:text-sm">
        Handcrafted with premium ingredients for every occasion
      </p>

      {/* Popular Cakes Images */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {sampleCakes.slice(0, 4).map((cake) => (
          <PublicCakeCard
            key={cake.id}
            name={cake.name}
            description={cake.description}
            status={cake.status}
            price={cake.price}
            images={[
              {
                url: cake.image,
                publicId: cake.id,
                alt: cake.name,
              },
            ]}
            cake={cake}
          />
        ))}
      </div>

      {/* View All Cakes Button */}
      <CustomButton
        variant="outlined"
        size="sm"
        className="mt-6"
        onClick={() => navigate(`/home/${branchSlug}/cakes`)}
      >
        View All Cakes
      </CustomButton>
    </div>
  );
}
