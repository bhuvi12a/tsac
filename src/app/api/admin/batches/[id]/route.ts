import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Batch } from '@/models/Batch';
import { StoreProduct } from '@/models/StoreProduct';

export async function GET(request: NextRequest, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        await dbConnect();
        const batch = await Batch.findById(params.id)
            .populate('product')
            .populate('brand');

        if (!batch) {
            return NextResponse.json(
                { success: false, message: 'Batch not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, data: batch });
    } catch (error) {
        console.error('Error fetching batch:', error);
        return NextResponse.json(
            { success: false, message: 'Failed to fetch batch' },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const body = await request.json();
        const { quantity, image } = body; // Allow updating quantity and potentially product image

        await dbConnect();
        const batch = await Batch.findById(params.id);

        if (!batch) {
            return NextResponse.json(
                { success: false, message: 'Batch not found' },
                { status: 404 }
            );
        }

        // Update batch
        if (quantity !== undefined) batch.quantity = Number(quantity);
        await batch.save();

        // Update product totals
        const product = await StoreProduct.findById(batch.product);
        if (product) {
            if (image) product.image = image;

            const allBatches = await Batch.find({ product: product._id });
            const totalQty = allBatches.reduce((sum, b) => sum + b.quantity, 0);
            product.totalQuantity = totalQty;
            product.batchCount = allBatches.length;
            await product.save();
        }

        return NextResponse.json({ success: true, data: batch });
    } catch (error) {
        console.error('Error updating batch:', error);
        return NextResponse.json(
            { success: false, message: 'Failed to update batch' },
            { status: 500 }
        );
    }
}

export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        await dbConnect();
        const batch = await Batch.findById(params.id);

        if (!batch) {
            return NextResponse.json(
                { success: false, message: 'Batch not found' },
                { status: 404 }
            );
        }

        const productId = batch.product;
        await Batch.findByIdAndDelete(params.id);

        // Update product totals
        const product = await StoreProduct.findById(productId);
        if (product) {
            const allBatches = await Batch.find({ product: productId });
            const totalQty = allBatches.reduce((sum, b) => sum + b.quantity, 0);
            product.totalQuantity = totalQty;
            product.batchCount = allBatches.length;
            // If no batches left, maybe delete product? Constraint says nothing. Keeping it.
            await product.save();
        }

        return NextResponse.json({ success: true, message: 'Batch deleted' });
    } catch (error) {
        console.error('Error deleting batch:', error);
        return NextResponse.json(
            { success: false, message: 'Failed to delete batch' },
            { status: 500 }
        );
    }
}
