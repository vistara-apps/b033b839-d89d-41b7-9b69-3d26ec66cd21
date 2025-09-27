import { NextRequest, NextResponse } from 'next/server';

// Farcaster Frame API for ChronoDraw
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { untrustedData } = body;

    if (!untrustedData) {
      return NextResponse.json({ error: 'Invalid frame data' }, { status: 400 });
    }

    const { buttonIndex, castId, fid } = untrustedData;

    // Handle different frame actions
    switch (buttonIndex) {
      case 1: // View Active Draws
        return NextResponse.json({
          frames: [
            {
              version: 'vNext',
              image: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames/image?type=active-draws`,
              buttons: [
                {
                  label: 'Create Draw',
                  action: 'post',
                  target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames?action=create`,
                },
                {
                  label: 'Enter Draw',
                  action: 'post',
                  target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames?action=enter`,
                },
                {
                  label: 'View Results',
                  action: 'post',
                  target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames?action=results`,
                },
              ],
              postUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames`,
            },
          ],
        });

      case 2: // Create Draw
        return NextResponse.json({
          frames: [
            {
              version: 'vNext',
              image: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames/image?type=create-draw`,
              input: {
                text: 'Draw Title',
              },
              buttons: [
                {
                  label: 'Set Details',
                  action: 'post',
                  target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames?action=create-form`,
                },
                {
                  label: 'Back',
                  action: 'post',
                  target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames`,
                },
              ],
              postUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames`,
            },
          ],
        });

      case 3: // Enter Draw
        return NextResponse.json({
          frames: [
            {
              version: 'vNext',
              image: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames/image?type=enter-draw`,
              input: {
                text: 'Draw ID',
              },
              buttons: [
                {
                  label: 'Enter Draw',
                  action: 'post',
                  target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames?action=enter-confirm`,
                },
                {
                  label: 'Back',
                  action: 'post',
                  target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames`,
                },
              ],
              postUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames`,
            },
          ],
        });

      default:
        return NextResponse.json({
          frames: [
            {
              version: 'vNext',
              image: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames/image?type=welcome`,
              buttons: [
                {
                  label: 'View Draws',
                  action: 'post',
                  target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames?action=view`,
                },
                {
                  label: 'Create Draw',
                  action: 'post',
                  target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames?action=create`,
                },
                {
                  label: 'My Draws',
                  action: 'post',
                  target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames?action=my-draws`,
                },
              ],
              postUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames`,
            },
          ],
        });
    }
  } catch (error) {
    console.error('Frame API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET handler for initial frame
export async function GET() {
  return NextResponse.json({
    frames: [
      {
        version: 'vNext',
        image: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames/image?type=welcome`,
        buttons: [
          {
            label: 'View Draws',
            action: 'post',
            target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames?action=view`,
          },
          {
            label: 'Create Draw',
            action: 'post',
            target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames?action=create`,
          },
          {
            label: 'My Draws',
            action: 'post',
            target: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames?action=my-draws`,
          },
        ],
        postUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/frames`,
      },
    ],
  });
}

