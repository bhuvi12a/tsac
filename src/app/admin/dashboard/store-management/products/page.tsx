'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FaArrowLeft, FaBoxOpen } from 'react-icons/fa';

interface Product {
    _id: string;
    name: string;
    brand: { _id: string, name: string };
    totalQuantity: number;
    batchCount: number;
    image?: string;
    updatedAt: string;
}

export default function ProductStock() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/admin/products');
            const data = await res.json();
            if (data.success) {
                setProducts(data.data);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6">
            <div className="mb-6">
                <Link
                    href="/admin/dashboard/store-management"
                    className="flex items-center text-gray-500 hover:text-gray-700 transition-colors mb-4"
                >
                    <FaArrowLeft className="mr-2" /> Back to Store Management
                </Link>
                <h1 className="text-2xl font-bold text-gray-800">Product Stock Overview</h1>
                <p className="text-gray-600">Aggregate view of inventory across all batches</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Product</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Brand</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Total Stock</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Batches</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Last Updated</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">Loading products...</td>
                                </tr>
                            ) : products.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No products found</td>
                                </tr>
                            ) : (
                                products.map((product) => (
                                    <tr key={product._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                {product.image ? (
                                                    <img src={product.image} alt="" className="h-10 w-10 rounded-full object-cover mr-3" />
                                                ) : (
                                                    <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center mr-3 text-gray-400">
                                                        <FaBoxOpen />
                                                    </div>
                                                )}
                                                <span className="font-medium text-gray-900">{product.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {product.brand?.name || 'Unknown'}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-bold text-emerald-600">
                                            {product.totalQuantity}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {product.batchCount}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(product.updatedAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <Link
                                                href={`/admin/dashboard/store-management?term=${encodeURIComponent(product.name)}`}
                                                className="text-emerald-600 hover:text-emerald-800 font-medium"
                                            >
                                                View Batches
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
