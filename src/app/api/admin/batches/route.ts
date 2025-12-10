import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Batch } from '@/models/Batch';
import { StoreProduct } from '@/models/StoreProduct';
import { Brand } from '@/models/Brand';

export async function GET(request: NextRequest) {
    try {
        await dbConnect();
        // Ensure models registered
        if (!StoreProduct || !Brand) { }

        const { searchParams } = new URL(request.url);
        const productId = searchParams.get('productId');
        const brandId = searchParams.get('brandId');

        const query: any = {};
        if (productId) query.product = productId;
        if (brandId) query.brand = brandId;

        const batches = await Batch.find(query)
            .populate('product', 'name')
            .populate('brand', 'name')
            .sort({ createdAt: -1 });

        return NextResponse.json({ success: true, data: batches });
    } catch (error) {
        console.error('Error fetching batches:', error);
        return NextResponse.json(
            { success: false, message: 'Failed to fetch batches' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { productName, brand, quantity, image } = body;

        // brand is expected to be an ID
        if (!productName || !brand || quantity === undefined || quantity === '') {
            return NextResponse.json(
                { success: false, message: 'Missing required fields' },
                { status: 400 }
            );
        }

        const quantityNum = Number(quantity);
        if (isNaN(quantityNum) || quantityNum < 0) {
            return NextResponse.json(
                { success: false, message: 'Invalid quantity' },
                { status: 400 }
            );
        }

        await dbConnect();

        function escapeRegex(string: string) {
            return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }

        // 1. Find or Create Product
        // We check if a product with this name AND brand exists result in StoreProduct
        let product = await StoreProduct.findOne({
            name: { $regex: new RegExp(`^${escapeRegex(productName)}$`, 'i') },
            brand: brand
        });

        if (!product) {
            product = await StoreProduct.create({
                name: productName,
                brand: brand,
                image: image || '',
                totalQuantity: 0,
                batchCount: 0
            });
        } else {
            // Update image if provided
            if (image) {
                product.image = image;
                await product.save();
            }
        }

        // 2. Create Batch
        const batch = await Batch.create({
            product: product._id,
            brand: brand,
            quantity: quantityNum
        });

        // 3. Update Product totals
        // Recalculate from all batches to be safe
        const allBatches = await Batch.find({ product: product._id });
        const totalQty = allBatches.reduce((sum, b) => sum + b.quantity, 0);

        product.totalQuantity = totalQty;
        product.batchCount = allBatches.length;
        await product.save();

        return NextResponse.json({ success: true, data: batch }, { status: 201 });
    } catch (error: any) {
        console.error('Error creating batch:', error);
        return NextResponse.json(
            { success: false, message: error.message || 'Failed to create batch' },
            { status: 500 }
        );
    }
}
