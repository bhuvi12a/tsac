import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Brand } from '@/models/Brand';

export async function GET(request: NextRequest) {
    try {
        await dbConnect();
        const brands = await Brand.find({}).sort({ name: 1 });
        return NextResponse.json({ success: true, data: brands });
    } catch (error) {
        console.error('Error fetching brands:', error);
        return NextResponse.json(
            { success: false, message: 'Failed to fetch brands' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name } = body;

        if (!name) {
            return NextResponse.json(
                { success: false, message: 'Brand name is required' },
                { status: 400 }
            );
        }

        await dbConnect();

        // Check if brand already exists
        const existingBrand = await Brand.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
        if (existingBrand) {
            return NextResponse.json(
                { success: false, message: 'Brand already exists' },
                { status: 409 }
            );
        }

        const brand = await Brand.create({ name });
        return NextResponse.json({ success: true, data: brand }, { status: 201 });
    } catch (error) {
        console.error('Error creating brand:', error);
        return NextResponse.json(
            { success: false, message: 'Failed to create brand' },
            { status: 500 }
        );
    }
}
