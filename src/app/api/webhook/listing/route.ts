import { NextRequest, NextResponse } from 'next/server';
import Pusher from 'pusher';

// Verify the webhook is from Supabase
const verifyWebhook = (request: NextRequest) => {
  const signature = request.headers.get('x-webhook-secret');
  const webhookSecret = process.env.WEBHOOK_SECRET;

  // Verify the secret header matches our environment variable
  if (!signature || !webhookSecret || signature !== webhookSecret) {
    return false;
  }

  return true;
};

export async function POST(request: NextRequest) {
  try {
    // Verify webhook (simplified for now)
    if (!verifyWebhook(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Handle INSERT events
    if (body.type === 'INSERT' && body.table === 'listings') {
      const listing = body.record;

      const appId = process.env.PUSHER_APP_ID;
      const key = process.env.NEXT_PUBLIC_PUSHER_APP_KEY;
      const secret = process.env.PUSHER_SECRET;
      const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
      if (!appId || !key || !secret || !cluster) {
        return NextResponse.json({ error: 'Webhook not configured' }, { status: 503 });
      }
      const pusher = new Pusher({ appId, key, secret, cluster, useTLS: true });
      // Broadcast to Pusher channel
      await pusher.trigger('listings', 'new-listing', {
        id: listing.id,
        area_name: listing.area_name,
        latitude: listing.latitude,
        longitude: listing.longitude,
        bedroom_count: listing.bedroom_count,
        full_bathroom_count: listing.full_bathroom_count,
        half_bathroom_count: listing.half_bathroom_count,
        price: listing.price,
        street: listing.street,
        unit: listing.unit,
        zip_code: listing.zip_code,
        created_at: listing.created_at
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
