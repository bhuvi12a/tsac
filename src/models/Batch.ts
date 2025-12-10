import mongoose, { Schema, model, models } from 'mongoose';

export interface IBatch {
    _id?: string;
    product: mongoose.Types.ObjectId | string;
    brand: mongoose.Types.ObjectId | string;
    quantity: number;
    createdAt: Date;
    updatedAt: Date;
}

const BatchSchema = new Schema<IBatch>({
    product: { type: Schema.Types.ObjectId, ref: 'StoreProduct', required: true },
    brand: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    quantity: { type: Number, required: true, min: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

BatchSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

export const Batch = models.Batch || model<IBatch>('Batch', BatchSchema);
