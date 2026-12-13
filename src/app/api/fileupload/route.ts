import {auth} from "@/auth";
import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { GridFSBucket } from "mongodb";
import { MongoClient } from 'mongodb';
import { finished } from 'stream/promises';


export async function POST(request: NextRequest) {
    const session = await auth();
    // if (!session) {
    //     redirect('/login');
    // }
    if (!session || !session.user?.email) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const contentLength = Number(request.headers.get('content-length') ?? 0);
    if (contentLength > 6 * 1024 * 1024) {
        return NextResponse.json({ message: 'File too large.' }, { status: 413 });
    }

    let client: MongoClient | null = null; // Initialize client to null for finally block
    try {
        const formData = await request.formData();
        const file = formData.get('file');

        if (!file || !(file instanceof Blob)) {
            return NextResponse.json({ message: 'No file uploaded or file is not a valid Blob.' }, { status: 400 });
        }

        const filename = (file as File).name || `untitled-${Date.now()}`;
        const contentType = (file as File).type || 'application/octet-stream';

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(contentType)) {
            return NextResponse.json({ message: 'Only images are allowed.' }, { status: 415 });
        }

        if ((file as File).size > 5 * 1024 * 1024) {
            return NextResponse.json({ message: 'File too large.' }, { status: 413 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
        const isPng = buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
        const isWebp = buffer.subarray(0, 4).equals(Buffer.from([0x52, 0x49, 0x46, 0x46])) && buffer.subarray(8, 12).equals(Buffer.from([0x57, 0x45, 0x42, 0x50]));

        if (!isJpeg && !isPng && !isWebp) {
            return NextResponse.json({ message: 'Only images are allowed.' }, { status: 415 });
        }

        client = new MongoClient(process.env.MONGODB_URI as string);
        await client.connect(); // Connect the client
        const db = client.db();

        const uploader = await db.collection('users').findOne(
            { email: session.user?.email },
            { projection: { _id: 1, email: 1 } }
        );
        if (!uploader) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const bucket = new GridFSBucket(db);

        const detectedContentType = isJpeg ? 'image/jpeg' : isPng ? 'image/png' : 'image/webp';

        const uploadStream = bucket.openUploadStream(filename, {
            metadata: {
                contentType: detectedContentType,
                uploadedBy: uploader._id,
                uploaderEmail: uploader.email,
                uploadDate: new Date(),
            },
        });

        const fileId = uploadStream.id;
        // await new Promise<void>((resolve, reject) => {
        //     uploadStream.end(buffer);
        // });
        uploadStream.end(buffer);
        await finished(uploadStream);
        return NextResponse.json({ message: 'File uploaded successfully!', fileId: fileId, filename: filename }, { status: 201 });
        // return Response.json({ message: 'Hello World' })
        // return new Response('Hello World', { status: 2001 })
    } catch {
        return NextResponse.json({ message: 'Failed to upload file.'}, { status: 500 });
    } finally {
        if (client) {
            await client.close();
        }
    }
}