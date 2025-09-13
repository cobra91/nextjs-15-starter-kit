import { createId } from '@paralleldrive/cuid2';

import { prisma } from '../../lib/prisma';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmailVerification(email: string) {
  try {
    // Generate verification token
    const token = createId();
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now

    // Store verification token
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token,
        expires,
      },
    });

    // Create verification URL
    const verificationUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/verify-email?token=${token}`;

    // Send email (using a service like Resend, SendGrid, or your preferred email provider)
    // For now, we'll log the verification URL
    console.log(`Verification email sent to ${email}: ${verificationUrl}`);

    await sendEmail({
      to: email,
      subject: 'Verify your email address',
      text: `Please verify your email address by clicking the following link: ${verificationUrl}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Verify your email address</h2>
          <p style="color: #666;">Thank you for registering with NextJS Starter Kit. Please verify your email address to activate your account.</p>
          <a href="${verificationUrl}" style="background-color: #0070f3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Verify Email</a>
          <p style="color: #999; font-size: 14px; margin-top: 16px;">This link will expire in 24 hours.</p>
          <p style="color: #999; font-size: 14px;">If you didn't create an account, you can safely ignore this email.</p>
        </div>
      `,
    });

    return true;
  } catch (error) {
    console.error('Error sending verification email:', error);
    return false;
  }
}

export async function sendPasswordResetEmail(email: string) {
  try {
    const token = createId();
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token,
        expires,
      },
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/reset-password?token=${token}`;

    await sendEmail({
      to: email,
      subject: 'Reset your password',
      text: `Please reset your password by clicking the following link: ${resetUrl}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Reset your password</h2>
          <p style="color: #666;">Someone requested a password reset for your NextJS Starter Kit account. If this was you, please reset your password.</p>
          <a href="${resetUrl}" style="background-color: #0070f3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Reset Password</a>
          <p style="color: #999; font-size: 14px; margin-top: 16px;">This link will expire in 1 hour.</p>
          <p style="color: #999; font-size: 14px;">If you didn't request a password reset, you can safely ignore this email.</p>
        </div>
      `,
    });

    return true;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    return false;
  }
}

async function sendEmail(options: EmailOptions) {
  // TODO: Implement actual email sending using your preferred service
  // Options: Resend, SendGrid, Postmark, or your own SMTP server

  console.log('Email to be sent:');
  console.log('To:', options.to);
  console.log('Subject:', options.subject);
  console.log('HTML:', options.html);

  // Example using Resend (uncomment and configure when ready):
  /*
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'noreply@nextjs-starter-kit.com',
        to: [options.to],
        subject: options.subject,
        html: options.html,
        text: options.text,
      }),
    })
    
    if (!response.ok) {
      throw new Error(`Email failed to send: ${response.statusText}`)
    }
    
    const result = await response.json()
    console.log('Email sent successfully:', result)
    
    return result
  } catch (error) {
    console.error('Error sending email:', error)
    throw error
  }
  */
}

export async function verifyEmail(token: string) {
  const validToken = await prisma.verificationToken.findUnique({
    where: { token },
  });

  if (!validToken) {
    throw new Error('Invalid verification token');
  }

  if (validToken.expires < new Date()) {
    await prisma.verificationToken.delete({
      where: { token },
    });
    throw new Error('Verification token has expired');
  }

  // Update user email verification
  await prisma.user.update({
    where: { email: validToken.identifier },
    data: { emailVerified: new Date() },
  });

  // Delete the verification token
  await prisma.verificationToken.delete({
    where: { token },
  });

  return true;
}
