import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'welcome';

  // Generate SVG image for Farcaster Frame
  const generateSVG = (content: string) => `
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#0f172a;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#1e293b;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bg)"/>
      <text x="600" y="200" text-anchor="middle" fill="#f1f5f9" font-family="Arial, sans-serif" font-size="48" font-weight="bold">
        ChronoDraw
      </text>
      <text x="600" y="260" text-anchor="middle" fill="#64748b" font-family="Arial, sans-serif" font-size="24">
        Verifiably Fair Draws
      </text>
      <text x="600" y="350" text-anchor="middle" fill="#cbd5e1" font-family="Arial, sans-serif" font-size="32">
        ${content}
      </text>
      <text x="600" y="580" text-anchor="middle" fill="#64748b" font-family="Arial, sans-serif" font-size="16">
        Powered by Base &amp; Chainlink VRF
      </text>
    </svg>
  `;

  let content = '';

  switch (type) {
    case 'welcome':
      content = 'Welcome to ChronoDraw!';
      break;
    case 'active-draws':
      content = 'Active Draws Available';
      break;
    case 'create-draw':
      content = 'Create a New Draw';
      break;
    case 'enter-draw':
      content = 'Enter a Draw';
      break;
    case 'results':
      content = 'View Draw Results';
      break;
    default:
      content = 'ChronoDraw - Fair Draws';
  }

  const svg = generateSVG(content);

  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=300',
    },
  });
}

