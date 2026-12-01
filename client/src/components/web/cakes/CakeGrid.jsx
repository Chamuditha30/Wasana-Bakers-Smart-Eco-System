import React from "react";
import PublicCakeCard from "../../../ui/PublicCakeCard";

export default function CakeGrid({ cakes }) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {cakes.map((cake) => (
        <PublicCakeCard
          key={cake._id}
          cake={cake}
          name={cake.name}
          description={cake.description}
          status={
            cake.isAvailable ? "Available" : "Unavailable"
          }
          price={
            cake.pricingType === "by_weight"
              ? `Rs. ${cake.pricePerKg} / kg`
              : `Rs. ${cake.price}`
          }
          images={cake.images}
        />
      ))}
    </div>
  );
}
