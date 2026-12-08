import React, { useState, useEffect } from "react";
import { LoaderCircle, Plus, Store, Star, Pencil, Trash2, Package } from "lucide-react";
import CreateProductModal from "../modals/CreateProductModal";
import { useDispatch, useSelector } from "react-redux";
import Header from "./Header";
import UpdateProductModal from "../modals/UpdateProductModal";
import ViewProductModal from "../modals/ViewProductModal";
import {
  toggleCreateProductModalOpened,
  toggleUpdateProductModalOpened,
  toggleViewProductModalOpened,
} from "../store/slices/extraSlice";
import {
  DeleteNewProduct,
  FetchAllproduct,
} from "../store/slices/productsSlice";

const Products = () => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [maxPage, setmaxPage] = useState(null);
  const [page, setPage] = useState(1);
  const dispatch = useDispatch();
  const {
    isViewProductModalOpened,
    isCreateProductModalOpened,
    isUpdateProductModalOpened,
  } = useSelector((state) => state.extra);
  const { loading, product, totalProduct, fetchingProduct } = useSelector(
    (state) => state.product,
  );
  useEffect(() => {
    dispatch(FetchAllproduct(page));
  }, [dispatch, page]);
  useEffect(() => {
    if (totalProduct !== undefined) {
      const newMax = Math.ceil(totalProduct / 10);
      setmaxPage(newMax || 1);
    }
  }, [totalProduct]);
  useEffect(() => {
    if (maxPage && page > maxPage) {
      setPage(maxPage);
    }
  }, [maxPage, page]);
  return (
    <>
      <main className="p-[10px] pl-[10px] w-full">
        <div className="flex-1 md:p-6">
          <Header />
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">All products</h1>
              <p className="mt-1 text-sm text-slate-500">Every product on the marketplace, with the store that sells it.</p>
            </div>
            {totalProduct !== undefined && (
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
                {Number(totalProduct).toLocaleString("en-PK")} total
              </span>
            )}
          </div>
          <div className="min-h-screen">
            <div
              className={`overflow-x-auto rounded-lg ${fetchingProduct ? "p-10" : product && product.length > 0 ? "shadow-lg" : ""}`}
            >
              {fetchingProduct ? (
                <div className="flex justify-center items-center py-20">
                  <div className="w-14 h-14 border-4 border-blue-500 border-r-transparent rounded-full animate-spin" />
                </div>
              ) : product && product.length > 0 ? (
                <>
                  <table className="min-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white text-sm">
                    <thead className="bg-slate-50 text-left text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-medium">Image</th>
                        <th className="px-4 py-3 font-medium">Title</th>
                        <th className="px-4 py-3 font-medium">Sold by</th>
                        <th className="px-4 py-3 font-medium">Category</th>
                        <th className="px-4 py-3 font-medium">Price</th>
                        <th className="px-4 py-3 font-medium">Stock</th>
                        <th className="px-4 py-3 font-medium">Rating</th>
                        <th className="px-4 py-3 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {product.map((product, index) => (
                        <tr
                          onClick={() => {
                            (setSelectedProduct(product),
                              dispatch(toggleViewProductModalOpened()));
                          }}
                          key={product.id || index}
                          className="cursor-pointer border-t border-slate-100 transition-colors hover:bg-slate-50/80"
                        >
                          <td className="py-3 px-4">
                            {product?.images?.[0]?.url ? (
                              <img
                                className="h-10 w-10 rounded-lg object-cover ring-1 ring-slate-200"
                                src={product.images[0].url}
                                alt={product?.name}
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                                <Package size={18} aria-hidden="true" />
                              </div>
                            )}
                          </td>
                          <td className="max-w-[220px] truncate px-4 py-3 font-medium text-slate-900">{product?.name}</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1.5 text-slate-700">
                              <Store size={14} className="text-slate-400" aria-hidden="true" />
                              {product?.seller_role === "Vendor" ? product?.store_name : "Shop Mate"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{product?.category}</td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                            Rs {Number(product?.price || 0).toLocaleString("en-PK")}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                Number(product?.stock) === 0
                                  ? "bg-red-50 text-red-700"
                                  : Number(product?.stock) <= 5
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {product?.stock}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1 text-slate-700">
                              <Star size={14} className="fill-yellow-400 text-yellow-400" aria-hidden="true" />
                              {Number(product?.ratings || 0).toFixed(1)}
                            </span>
                          </td>
                          <td className="flex gap-2 px-4 py-3">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                (setSelectedProduct(product),
                                  dispatch(toggleUpdateProductModalOpened()));
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100"
                            >
                              <Pencil size={15} aria-hidden="true" /> Update
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProduct(product);
                                dispatch(DeleteNewProduct(product.id, page));
                              }}
                              className="inline-flex min-w-[96px] items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-100"
                            >
                              {selectedProduct?.id === product.id && loading ? (
                                <LoaderCircle className="h-5 w-5 animate-spin" />
                              ) : (
                                <>
                                  <Trash2 size={15} aria-hidden="true" /> Delete
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {maxPage > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-6 mb-5">
                      <button
                        onClick={() => setPage((p) => Math.max(p - 1, 1))}
                        disabled={page === 1}
                        className="px-4 py-2 text-sm rounded-md border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      >
                        ← Prev
                      </button>
                      {Array.from({ length: maxPage }, (_, i) => i + 1).map(
                        (p) => (
                          <button
                            key={p}
                            onClick={() => setPage(p)}
                            className={`px-4 py-2 text-sm rounded-md border transition-all ${page === p ? "bg-blue-500 text-white border-blue-500 font-semibold" : "bg-white border-gray-300 hover:bg-gray-100 text-gray-700"}`}
                          >
                            {p}
                          </button>
                        ),
                      )}
                      <button
                        onClick={() => setPage((p) => Math.min(p + 1, maxPage))}
                        disabled={page === maxPage}
                        className="px-4 py-2 text-sm rounded-md border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      >
                        Next →
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                  <h3 className="text-lg font-medium text-gray-500">
                    No Product Found
                  </h3>
                </div>
              )}
            </div>
          </div>
        </div>
        <button
          onClick={() => dispatch(toggleCreateProductModalOpened())}
          title="Create New Product"
          className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg z-50 transition-all duration-300"
        >
          <Plus size={20} />
        </button>
      </main>
      {isCreateProductModalOpened && <CreateProductModal />}
      {isUpdateProductModalOpened && (
        <UpdateProductModal selectedProduct={selectedProduct} />
      )}
      {isViewProductModalOpened && (
        <ViewProductModal selectedProduct={selectedProduct} />
      )}
    </>
  );
};

export default Products;