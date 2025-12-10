import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { StoreProduct } from '@/models/StoreProduct';
import { Brand } from '@/models/Brand';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    // Ensure models are registered
    if (!StoreProduct || !Brand) { }

    const products = await StoreProduct.find({})
      .populate('brand', 'name')
      .sort({ updatedAt: -1 });

    return NextResponse.json({ success: true, data: products });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
