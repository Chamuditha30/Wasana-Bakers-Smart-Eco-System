import React, { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { useParams } from "react-router-dom";
import { getAllPublicProducts } from "../../services/productService";
import { initialPublicProductFilters } from "../../constants/productConstants";
import CakeFilters from "../../components/web/cakes/CakeFilters";
import CakeGrid from "../../components/web/cakes/CakeGrid";
import CakePagination from "../../components/web/cakes/CakePagination";
import CustomButton from "../../ui/CustomButton";

export default function CakesPage() {
  //get branch slug from params
  const { branchSlug } = useParams();

  //initialize filters
  const [filters, setFilters] = useState(initialPublicProductFilters);

  //initialize products
  const [cakes, setCakes] = useState([]);

  //initialize pagination details
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  //initialize loading and error
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  //handle filter changes
  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({
      ...prev,
      [name]: value,
      page: 1,
    }));
  };

  //handle pagination changes
  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages || page === filters.page) {
      return;
    }

    setFilters((prev) => ({
      ...prev,
      page,
    }));

    //scroll to catalogue heading
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  //retrieve public products
  useEffect(() => {
    let ignore = false;

    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getAllPublicProducts(branchSlug, filters);

        if (!ignore) {
          setCakes(data.products);
          setTotalProducts(data.total);
          setTotalPages(data.totalPages);

          //handle page becoming unavailable
          if (data.totalPages > 0 && filters.page > data.totalPages) {
            setFilters((prev) => ({
              ...prev,
              page: data.totalPages,
            }));
          }
        }
      } catch (error) {
        if (!ignore) {
          setCakes([]);
          setTotalProducts(0);
          setTotalPages(0);
          setError(error.response?.data?.message || "Unable to retrieve cakes");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    if (branchSlug) {
      fetchProducts();
    } else {
      setLoading(false);
      setError("Branch not found");
    }

    return () => {
      ignore = true;
    };
  }, [branchSlug, filters]);

  const hasActiveFilters =
    filters.search !== "" ||
    filters.category !== "" ||
    filters.isAvailable !== "";

  return (
    <div className="bg-surface w-full">
      {/* Heading */}
      <div className="px-4 py-10 md:px-8">
        <h1 className="text-4xl leading-tight font-bold text-gray-800 md:text-5xl">
          Cake Catalogue
        </h1>

        <p className="text-tertiary max-w-xl text-lg leading-relaxed">
          Browse our full range of handcrafted cakes.
        </p>
      </div>

      {/* Cakes Catalogue */}
      <section className="w-full justify-between px-4 pb-10 md:px-8">
        {/* Search and Filter Container */}
        <div className="rounded-2xl bg-white p-4 shadow-md">
          {/* Search Bar */}
          <div className="flex items-center gap-3 rounded-xl border border-gray-300 px-4 py-3 focus-within:border-red-600">
            <Search className="h-5 w-5 text-gray-600" />

            <input
              type="text"
              placeholder="Search cakes..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="w-full bg-transparent text-gray-700 outline-none"
            />
          </div>

          {/* Filter Options */}
          <CakeFilters filters={filters} onFilterChange={handleFilterChange} />

          {hasActiveFilters && (
            <div className="mt-4 flex justify-end">
              <CustomButton
                variant="outlined"
                size="sm"
                className="hover:bg-surface w-auto"
                onClick={() => setFilters(initialPublicProductFilters)}
              >
                Reset Filters
              </CustomButton>
            </div>
          )}
        </div>

        {/* Cake Card Grid */}
        {loading ? (
          <p className="py-10 text-center text-gray-500">Loading cakes...</p>
        ) : error ? (
          <p className="py-10 text-center text-red-600" role="alert">
            {error}
          </p>
        ) : cakes.length === 0 ? (
          <p className="py-10 text-center text-gray-500">No cakes found.</p>
        ) : (
          <>
            <CakeGrid cakes={cakes} />

            <CakePagination
              currentPage={filters.page}
              totalPages={totalPages}
              totalProducts={totalProducts}
              limit={filters.limit}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>
    </div>
  );
}
