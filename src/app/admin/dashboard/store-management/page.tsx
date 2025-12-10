'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaFilter } from 'react-icons/fa';

interface Batch {
    _id: string;
    product: { _id: string; name: string };
    brand: { _id: string; name: string };
    quantity: number;
    createdAt: string;
}

export default function StoreManagement() {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterBrand, setFilterBrand] = useState('');
    const [brands, setBrands] = useState<{ _id: string, name: string }[]>([]);

    // Stats
    const [totalProducts, setTotalProducts] = useState(0);
    const [totalQuantity, setTotalQuantity] = useState(0);

    useEffect(() => {
        fetchBrands();
        fetchBatches();
    }, []);

    const fetchBrands = async () => {
        try {
            const res = await fetch('/api/admin/brands');
            const data = await res.json();
            if (data.success) {
                setBrands(data.data);
            }
        } catch (error) {
            console.error('Error fetching brands:', error);
        }
    };

    const fetchBatches = async () => {
        setLoading(true);
        try {
            // Build query params
            const params = new URLSearchParams();
            if (filterBrand) params.append('brandId', filterBrand);

            const res = await fetch(`/api/admin/batches?${params.toString()}`);
            const data = await res.json();
            if (data.success) {
                setBatches(data.data);
                calculateStats(data.data);
            }
        } catch (error) {
            console.error('Error fetching batches:', error);
        } finally {
            setLoading(false);
        }
    };

    // Re-fetch when filter changes
    useEffect(() => {
        if (!loading) fetchBatches();
    }, [filterBrand]);

    const calculateStats = (data: Batch[]) => {
        const uniqueProducts = new Set(data.map(b => b.product?._id)).size;
        const totalQty = data.reduce((sum, b) => sum + b.quantity, 0);
        setTotalProducts(uniqueProducts);
        setTotalQuantity(totalQty);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this batch? This will effect product stock.')) return;

        try {
            const res = await fetch(`/api/admin/batches/${id}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.success) {
                alert('Batch deleted successfully');
                fetchBatches();
            } else {
                alert(data.message || 'Failed to delete batch');
            }
        } catch (error) {
            alert('Error deleting batch');
        }
    };

    const filteredBatches = batches.filter(batch =>
        batch.product?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        batch.brand?.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Store Management</h1>
                    <p className="text-gray-600">Manage product batches and inventory</p>
                </div>
                <div className="flex gap-3">
                    <Link
                        href="/admin/dashboard/store-management/products"
                        className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Product Stock
                    </Link>
                    <Link
                        href="/admin/dashboard/store-management/create-batch"
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all shadow-md"
                    >
                        <FaPlus /> Create Batch
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-500">Total Products (in batches)</p>
                    <p className="text-2xl font-bold text-gray-800">{totalProducts}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-500">Total Quantity</p>
                    <p className="text-2xl font-bold text-emerald-600">{totalQuantity}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <FaSearch className="absolute left-3 top-3 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by product or brand..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="w-full md:w-64 relative">
                        <FaFilter className="absolute left-3 top-3 text-gray-400" />
                        <select
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none bg-white"
                            value={filterBrand}
                            onChange={(e) => setFilterBrand(e.target.value)}
                        >
                            <option value="">All Brands</option>
                            {brands.map(brand => (
                                <option key={brand._id} value={brand._id}>{brand.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Batch ID</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Product Name</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Brand</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Quantity</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Created Date</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">Loading batches...</td>
                                </tr>
                            ) : filteredBatches.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No batches found</td>
                                </tr>
                            ) : (
                                filteredBatches.map((batch) => (
                                    <tr key={batch._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 text-sm text-gray-500 font-mono">
                                            {batch._id.substring(batch._id.length - 6).toUpperCase()}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{batch.product?.name || 'Unknown'}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            <span className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium">
                                                {batch.brand?.name || 'Unknown'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{batch.quantity}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(batch.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <div className="flex gap-3">
                                                <Link
                                                    href={`/admin/dashboard/store-management/edit-batch/${batch._id}`}
                                                    className="text-blue-600 hover:text-blue-800 transition-colors"
                                                    title="Edit"
                                                >
                                                    <FaEdit />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(batch._id)}
                                                    className="text-red-600 hover:text-red-800 transition-colors"
                                                    title="Delete"
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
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
