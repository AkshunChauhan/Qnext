'use server';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { description, url } = body;

    if (!description) {
      return new NextResponse('Description is required', { status: 400 });
    }

    await addDoc(collection(db, 'bug_reports'), {
      description,
      url,
      createdAt: serverTimestamp(),
    });

    return new NextResponse('Bug report submitted successfully', { status: 200 });
  } catch (error) {
    console.error('Error submitting bug report:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
