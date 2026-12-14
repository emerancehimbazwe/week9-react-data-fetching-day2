
import { useEffect, useState, lazy, Suspense } from "react"
import axios from "axios"
import {
  fetchProducts,
  fetchCategories,
  fetchProductsByCategory,
  createProduct,
  deleteProduct,
} from "./api/products"

import ProductGridSkeleton from "./components/ProductGridSkeleton"
import ErrorState from "./components/ErrorState"
import ReviewsWidget from "./components/ReviewsWidget"
import ReviewsErrorBoundary from "./components/ReviewsErrorBoundary"
import EmptyStatesGallery from "./components/empty-states/EmptyStatesGallery"
import ChartSkeleton from "./components/ChartSkeleton"
import useDelayedFlag from "./hooks/useDelayedFlag"
import useOnlineStatus from "./hooks/useOnlineStatus"

const SalesChart = lazy(() => import("./components/SalesChart.jsx"))

function App() {
  const getUrlValue = (name, fallback) =>
    new URLSearchParams(window.location.search).get(name) ?? fallback

  const [category, setCategory] = useState(() => getUrlValue("category", ""))
  const [page, setPage] = useState(() => Number(getUrlValue("page", "1")))
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [status, setStatus] = useState("loading")
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [retryCount, setRetryCount] = useState(0)
  const [emptyTest, setEmptyTest] = useState(false)

  const showDelayedLoading = useDelayedFlag(status === "loading", 300)
  const isOnline = useOnlineStatus()

  const limit = 8
  const skip = (page - 1) * limit

  useEffect(() => {
    const url = new URL(window.location.href)

    if (category) url.searchParams.set("category", category)
    else url.searchParams.delete("category")

    url.searchParams.set("page", String(page))

    window.history.replaceState(null, "", url.toString())
  }, [category, page])

  useEffect(() => {
    const controller = new AbortController()

    async function loadData() {
      try {
        setStatus("loading")
        setError(null)

        const productsPromise = emptyTest
          ? Promise.resolve({ products: [], total: 0 })
          : category
            ? fetchProductsByCategory(category, {
                limit,
                skip,
                signal: controller.signal,
              })
            : fetchProducts({
                limit,
                skip,
                signal: controller.signal,
              })

        const [productsResult, categoriesResult] = await Promise.allSettled([
          productsPromise,
          fetchCategories({ signal: controller.signal }),
        ])

        if (productsResult.status === "rejected") {
          throw productsResult.reason
        }

        setProducts(productsResult.value.products)

        if (categoriesResult.status === "fulfilled") {
          setCategories(categoriesResult.value)
        } else {
          setError("Products loaded, but categories could not be loaded.")
        }

        setStatus("success")
      } catch (error) {
        if (axios.isCancel(error)) return

        setError(error.message)
        setStatus("error")
      }
    }

    loadData()

    return () => controller.abort()
  }, [category, page, retryCount, emptyTest])

  async function handleAddProduct(event) {
    event.preventDefault()

    if (!title.trim() || price === "" || Number(price) < 0) return

    try {
      setSaving(true)
      setError(null)

      const newProduct = await createProduct({
        title: title.trim(),
        price: Number(price),
      })

      setProducts((previous) => [newProduct, ...previous])
      setTitle("")
      setPrice("")
    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    const previousProducts = products

    setProducts((previous) =>
      previous.filter((product) => product.id !== id)
    )

    setDeletingId(id)
    setError(null)

    try {
      await deleteProduct(id)
    } catch (error) {
      setProducts(previousProducts)
      setError(error.message)
    } finally {
      setDeletingId(null)
    }
  }

  function handleRetry() {
    setRetryCount((count) => count + 1)
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      {!isOnline && (
        <div
          className="mb-6 rounded-lg bg-yellow-100 p-4 text-center text-yellow-800"
          role="status"
          aria-live="polite"
        >
          You're offline. Some information may be out of date.
        </div>
      )}

      <h1 className="mb-6 text-center text-3xl font-bold">
        Week 9 Mini Shop
      </h1>

      <form
        onSubmit={handleAddProduct}
        className="mb-8 rounded-lg bg-white p-5 shadow"
      >
        <h2 className="mb-4 text-xl font-semibold">Add Product</h2>

        <div className="flex flex-wrap gap-3">
          <input
            className="rounded border p-2"
            placeholder="Product name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <input
            className="rounded border p-2"
            type="number"
            min="0"
            step="0.01"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={saving || !isOnline}
            className="rounded bg-green-600 px-4 py-2 text-white disabled:opacity-50"
          >
            {saving ? "Adding..." : "Add Product"}
          </button>
        </div>
      </form>

      {error && status !== "error" && (
        <p className="mb-4 rounded bg-red-50 p-3 text-red-700" role="alert">
          {error}
        </p>
      )}

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label className="font-semibold">Category:</label>

        <select
          className="rounded border bg-white p-2"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value)
            setPage(1)
          }}
        >
          <option value="">All products</option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setEmptyTest((previous) => !previous)}
          className="rounded bg-gray-700 px-4 py-2 text-white"
        >
          {emptyTest ? "Show Real Products" : "Test Empty Product State"}
        </button>
      </div>

      {status === "loading" && products.length === 0 && (
        <>
          <ProductGridSkeleton />

          {showDelayedLoading && (
            <p
              className="mt-4 text-center text-gray-600"
              role="status"
              aria-live="polite"
            >
              Loading products...
            </p>
          )}
        </>
      )}

      {status === "error" && products.length === 0 && (
        <ErrorState message={error} onRetry={handleRetry} />
      )}

      {status === "error" && products.length > 0 && (
        <div className="mb-4 rounded-lg bg-yellow-50 p-4" role="alert">
          <p className="mb-3 text-yellow-800">
            Could not refresh products: {error}. Showing previously loaded products.
          </p>
          <button
            onClick={handleRetry}
            disabled={!isOnline}
            className="rounded bg-yellow-700 px-4 py-2 text-white disabled:opacity-50"
          >
            Retry
          </button>
        </div>
      )}

      {(status === "success" ||
        (status === "loading" && products.length > 0) ||
        (status === "error" && products.length > 0)) && (
        <>
          {status === "loading" && (
            <p
              className="mb-3 text-center text-gray-600"
              role="status"
              aria-live="polite"
            >
              Updating products...
            </p>
          )}

          {status === "success" && products.length === 0 && (
            <div className="rounded-lg bg-white p-8 text-center shadow">
              <h2 className="mb-2 text-xl font-semibold">
                No products found
              </h2>
              <p className="text-gray-600">
                There are no products available in this category.
              </p>
            </div>
          )}

          {products.length > 0 && (
            <div
              className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 transition-opacity duration-300 ${
                status === "loading" ? "opacity-50" : "opacity-100"
              }`}
              aria-busy={status === "loading"}
            >
              {products.map((product) => (
                <div
                  key={product.id}
                  className="rounded-lg bg-white p-4 shadow"
                >
                  <img
                    src={product.thumbnail || "https://placehold.co/300x200"}
                    alt={product.title}
                    className="mb-3 h-40 w-full object-contain"
                  />

                  <h2 className="font-semibold">{product.title}</h2>

                  <p className="mt-2 font-bold text-green-700">
                    ${product.price}
                  </p>

                  <button
                    onClick={() => handleDelete(product.id)}
                    disabled={
                      deletingId === product.id || status === "loading" || !isOnline
                    }
                    className="mt-3 rounded bg-red-600 px-3 py-2 text-white disabled:opacity-50"
                  >
                    {deletingId === product.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {status === "success" && products.length > 0 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>

              <span>Page {page}</span>

              <button
                className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
                disabled={products.length < limit}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      <Suspense fallback={<ChartSkeleton />}>
        <SalesChart />
      </Suspense>

      <EmptyStatesGallery />

      <ReviewsErrorBoundary>
        <ReviewsWidget />
      </ReviewsErrorBoundary>
    </div>
  )
}

export default App
