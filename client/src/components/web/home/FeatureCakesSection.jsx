import React, { useState, useEffect } from "react";
import CustomButton from "../../../ui/CustomButton";
import PublicCakeCard from "../../../ui/PublicCakeCard";
import { useNavigate, useParams } from "react-router-dom";
import { getAllPublicProducts } from "../../../services/productService";

export default function FeatureCakesSection() {
  //initialize navigation
  const navigate = useNavigate();

  //get branch slug from params
  const { branchSlug } = useParams();

  //initialize popular cakes
  const [cakes, setCakes] = useState([]);

  //initialize loading state
  const [loading, setLoading] = useState(true);

  //initialize error state
  const [error, setError] = useState("");

  //retrieve popular cakes
  useEffect(() => {
    if (!branchSlug) {
      setLoading(false);
      return;
    }

    let ignore = false;

    const fetchPopularCakes = async () => {
      setLoading(true);
      setError("");
      setCakes([]);

      try {
        //retrieve available products
        const data = await getAllPublicProducts(branchSlug, {
          isAvailable: "true",
          page: 1,
          limit: 4,
        });

        if (!ignore) {
          setCakes(data.products || []);
        }
      } catch (error) {
        if (!ignore) {
          setError(
            error.response?.data?.message || "Unable to retrieve popular cakes",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchPopularCakes();

    //ignore outdated responses
    return () => {
      ignore = true;
    };
  }, [branchSlug]);

  return (
    <div className="flex w-full flex-col items-center gap-2 bg-white px-4 py-12 md:px-10 md:py-10">
      {/* Section label */}
      <p className="text-sm font-medium text-red-600">OUR SPECIALTIES</p>

      {/* Heading */}
      <h2 className="text-center text-3xl font-semibold text-gray-800">
        Featured Cakes
      </h2>

      {/* Description */}
      <p className="text-tertiary text-sm font-medium md:text-sm pb-2">
        Handcrafted with premium ingredients for every occasion
      </p>

      {/* Popular Cakes Images */}
      <div>
        {/* loading state */}
        {loading && (
          <p className="text-tertiary py-8 text-sm">Loading cakes...</p>
        )}

        {/* error state */}
        {!loading && error && (
          <p className="py-8 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        {/* empty state */}
        {!loading && !error && cakes.length === 0 && (
          <p className="text-tertiary py-8 text-sm">
            No cakes are currently available.
          </p>
        )}

        {/* popular cakes grid */}
        {!loading && !error && cakes.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {cakes.map((cake) => (
              <PublicCakeCard
                key={cake._id}
                cake={cake}
                name={cake.name}
                description={cake.description}
                status={cake.isAvailable ? "Available" : "Unavailable"}
                price={
                  cake.pricingType === "by_weight"
                    ? `Rs. ${cake.pricePerKg.toLocaleString()} / kg`
                    : `Rs. ${cake.price.toLocaleString()}`
                }
                images={cake.images || []}
              />
            ))}
          </div>
        )}
      </div>

      {/* View All Cakes Button */}
      <div className="mt-6 w-fit">
        <CustomButton
          variant="outlined"
          size="sm"
          onClick={() => navigate(`/home/${branchSlug}/cakes`)}
        >
          View All Cakes
        </CustomButton>
      </div>
    </div>
  );
}
