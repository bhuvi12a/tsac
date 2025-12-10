'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaArrowLeft, FaCloudUploadAlt, FaPlus } from 'react-icons/fa';

export default function CreateBatch() {
    const router = useRouter();
    const [brands, setBrands] = useState<{ _id: string, name: string }[]>([]);
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        productName: '',
        brand: '',
        quantity: '',
        image: ''
    });

    // New Brand State
    const [showNewBrandInput, setShowNewBrandInput] = useState(false);
    const [newBrandName, setNewBrandName] = useState('');

    useEffect(() => {
        fetchBrands();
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

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // In a real app, upload to server/S3. Here we simulate or use base64 for MVP.
            // For this task, let's assume we convert to base64 or just put a placeholder if not implemented.
            // We'll implemented simple base64 for now to make it work 'in-memory' style or small usage.
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, image: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/admin/batches', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();

            if (data.success) {
                alert('Batch created successfully');
                router.push('/admin/dashboard/store-management');
            } else {
                alert(data.message || 'Failed to create batch');
            }
        } catch (error) {
            console.error('Error creating batch:', error);
            alert('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateBrand = async () => {
        if (!newBrandName.trim()) return;
        try {
            const res = await fetch('/api/admin/brands', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newBrandName })
            });
            const data = await res.json();
            if (data.success) {
                setBrands(prev => [...prev, data.data]);
                setFormData(prev => ({ ...prev, brand: data.data._id }));
                setNewBrandName('');
                setShowNewBrandInput(false);
            } else {
                alert(data.message);
            }
        } catch (error) {
            alert('Failed to create brand');
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="mb-6">
                <Link
                    href="/admin/dashboard/store-management"
                    className="flex items-center text-gray-500 hover:text-gray-700 transition-colors mb-4"
                >
                    <FaArrowLeft className="mr-2" /> Back to Store Management
                </Link>
                <h1 className="text-2xl font-bold text-gray-800">Create New Batch</h1>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Product Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Product Name *
                        </label>
                        <input
                            type="text"
                            name="productName"
                            value={formData.productName}
                            onChange={handleInputChange}
                            required
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
                            placeholder="e.g. Ashwagandha Powder"
                        />
                    </div>

                    {/* Brand Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Brand *
                        </label>
                        <div className="flex gap-2">
                            <select
                                name="brand"
                                value={formData.brand}
                                onChange={handleInputChange}
                                required
                                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                            >
                                <option value="">Select a Brand</option>
                                {brands.map(brand => (
                                    <option key={brand._id} value={brand._id}>{brand.name}</option>
                                ))}
                            </select>
                            <button
                                type="button"
                                onClick={() => setShowNewBrandInput(!showNewBrandInput)}
                                className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
                                title="Add New Brand"
                            >
                                <FaPlus />
                            </button>
                        </div>

                        {/* Inline New Brand Creation */}
                        {showNewBrandInput && (
                            <div className="mt-3 flex gap-2 animate-in fade-in slide-in-from-top-2">
                                <input
                                    type="text"
                                    value={newBrandName}
                                    onChange={(e) => setNewBrandName(e.target.value)}
                                    placeholder="New Brand Name"
                                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={handleCreateBrand}
                                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700"
                                >
                                    Add
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Quantity */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Quantity *
                        </label>
                        <input
                            type="number"
                            name="quantity"
                            value={formData.quantity}
                            onChange={handleInputChange}
                            required
                            min="0"
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
                            placeholder="0"
                        />
                    </div>

                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Product Image *
                        </label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-emerald-500 transition-colors">
                            <div className="space-y-1 text-center">
                                {formData.image ? (
                                    <div className="relative w-32 h-32 mx-auto mb-4">
                                        <img src={formData.image} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                                        <button
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, image: '' }))}
                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 text-xs hover:bg-red-600"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ) : (
                                    <FaCloudUploadAlt className="mx-auto h-12 w-12 text-gray-400" />
                                )}
                                <div className="flex text-sm text-gray-600 justify-center">
                                    <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-emerald-600 hover:text-emerald-500 focus-within:outline-none">
                                        <span>Upload a file</span>
                                        <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageUpload} required={!formData.image} />
                                    </label>
                                    <p className="pl-1">or drag and drop</p>
                                </div>
                                <p className="text-xs text-gray-500">PNG, JPG, WEBP up to 5MB</p>
                            </div>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {loading ? 'Creating Batch...' : 'Create Batch'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
