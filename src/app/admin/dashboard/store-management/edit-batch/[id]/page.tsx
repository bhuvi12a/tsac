'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaArrowLeft, FaCloudUploadAlt, FaSave, FaTrash } from 'react-icons/fa';

export default function EditBatch(props: { params: Promise<{ id: string }> }) {
    const params = use(props.params);
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        productName: '',
        brand: '',
        quantity: '',
        image: '',
        brandName: '' // for display
    });

    useEffect(() => {
        fetchBatch();
    }, []);

    const fetchBatch = async () => {
        try {
            const res = await fetch(`/api/admin/batches/${params.id}`);
            const data = await res.json();
            if (data.success) {
                setFormData({
                    productName: data.data.product?.name || '',
                    brand: data.data.brand?._id || '',
                    brandName: data.data.brand?.name || '',
                    quantity: data.data.quantity,
                    image: data.data.product?.image || '' // Show product image
                });
            } else {
                alert('Batch not found');
                router.push('/admin/dashboard/store-management');
            }
        } catch (error) {
            console.error('Error fetching batch:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, image: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const res = await fetch(`/api/admin/batches/${params.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    quantity: formData.quantity,
                    image: formData.image
                })
            });
            const data = await res.json();

            if (data.success) {
                alert('Batch updated successfully');
                router.push('/admin/dashboard/store-management');
            } else {
                alert(data.message || 'Failed to update batch');
            }
        } catch (error) {
            console.error('Error updating batch:', error);
            alert('Something went wrong');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this batch? Product stock will be reduced.')) return;

        try {
            const res = await fetch(`/api/admin/batches/${params.id}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.success) {
                alert('Batch deleted successfully');
                router.push('/admin/dashboard/store-management');
            } else {
                alert(data.message || 'Failed to delete batch');
            }
        } catch (error) {
            alert('Error deleting batch');
        }
    };

    if (loading) {
        return <div className="p-6 text-center text-gray-500">Loading batch details...</div>;
    }

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <Link
                        href="/admin/dashboard/store-management"
                        className="flex items-center text-gray-500 hover:text-gray-700 transition-colors mb-4"
                    >
                        <FaArrowLeft className="mr-2" /> Back to Store Management
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-800">Edit Batch</h1>
                </div>
                <button
                    onClick={handleDelete}
                    className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                >
                    <FaTrash /> Delete Batch
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Read Only Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-2">
                                Product Name
                            </label>
                            <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-700">
                                {formData.productName}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-2">
                                Brand
                            </label>
                            <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-700">
                                {formData.brandName}
                            </div>
                        </div>
                    </div>

                    {/* Editable Quantity */}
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
                        />
                    </div>

                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Product Image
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
                                    <label htmlFor="file-upload-edit" className="relative cursor-pointer bg-white rounded-md font-medium text-emerald-600 hover:text-emerald-500 focus-within:outline-none">
                                        <span>Change Image</span>
                                        <input id="file-upload-edit" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageUpload} />
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            <FaSave className="mr-2 mt-0.5" />
                            {saving ? 'Saving Changes...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
