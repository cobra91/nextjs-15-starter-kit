import { NextRequest, NextResponse } from 'next/server';

import { sendPasswordResetEmail } from '@/utils/email';

import { prisma } from '../../../../lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      // Don't reveal if user doesn't exist (security)
      return NextResponse.json({
        message: 'If the email exists, you will receive a password reset link',
      });
    }

    // Send password reset email
    const success = await sendPasswordResetEmail(email);

    if (!success) {
      return NextResponse.json({ error: 'Failed to send password reset email' }, { status: 500 });
    }

    return NextResponse.json({
      message: 'If the email exists, you will receive a password reset link',
    });
  } catch (error) {
    console.error('Error requesting password reset:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
