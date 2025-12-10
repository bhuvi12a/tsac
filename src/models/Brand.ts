import mongoose, { Schema, model, models } from 'mongoose';

export interface IBrand {
    _id?: string;
    name: string;
    createdAt: Date;
}

const BrandSchema = new Schema<IBrand>({
    name: { type: String, required: true, unique: true },
    createdAt: { type: Date, default: Date.now }
});

export const Brand = models.Brand || model<IBrand>('Brand', BrandSchema);
