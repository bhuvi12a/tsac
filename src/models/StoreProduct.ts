import mongoose, { Schema, model, models } from 'mongoose';

export interface IProduct {
    _id?: string;
    name: string;
    brand: mongoose.Types.ObjectId | string;
    image?: string;
    totalQuantity: number;
    batchCount: number;
    slug?: string;
    createdAt: Date;
    updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>({
    name: { type: String, required: true },
    brand: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    image: { type: String },
    totalQuantity: { type: Number, default: 0 },
    batchCount: { type: Number, default: 0 },
    slug: { type: String, unique: true, sparse: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Update timestamp on save
ProductSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

export const StoreProduct = models.StoreProduct || model<IProduct>('StoreProduct', ProductSchema);
