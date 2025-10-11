import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { routeType, routes } = body;

    if (!routeType || !routes) {
      return NextResponse.json(
        { error: 'Invalid request parameters' },
        { status: 400 }
      );
    }

    const selectedRoute = routes[routeType];
    const standardRoute = routes.standard;

    // Create prompt based on PRD 2.0 specifications
    const prompt = `You are 'Green Path', a friendly and helpful AI assistant for urban walkers. Your goal is to explain the benefits of a healthier route in a simple, encouraging, and concise way.

A user is comparing walking routes.
- Standard Route: ${standardRoute.duration_min} minutes, ${standardRoute.distance_km} km.
- Selected '${getRouteName(routeType)}': ${selectedRoute.duration_min} minutes, ${selectedRoute.distance_km} km.
${
  selectedRoute.pm_reduction_pct
    ? `- Key benefit: ${selectedRoute.pm_reduction_pct}% less fine dust exposure`
    : ''
}
${
  selectedRoute.green_ratio_pct
    ? `- Key benefit: passes through ${selectedRoute.green_ratio_pct}% green space`
    : ''
}

Based on this, generate a one-sentence summary for the selected route in Korean. Highlight the trade-off (extra time if any) and the main benefit. Use a friendly and positive tone.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 150,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const summary = message.content[0].type === 'text' ? message.content[0].text : '';

    return NextResponse.json({ summary });
  } catch (error) {
    console.error('Error in summary API:', error);

    // Provide fallback summaries if API fails
    const { routeType, routes } = await request.json();
    const fallbackSummaries = getFallbackSummary(routeType, routes);

    return NextResponse.json({ summary: fallbackSummaries });
  }
}

function getRouteName(routeType: string): string {
  switch (routeType) {
    case 'standard':
      return '표준 경로';
    case 'clear_air':
      return '맑은 공기 길';
    case 'green':
      return '녹색 길';
    default:
      return '경로';
  }
}

function getFallbackSummary(routeType: string, routes: { [key: string]: { duration_min: number; pm_reduction_pct?: number } }): string {
  const selectedRoute = routes[routeType];
  const standardRoute = routes.standard;
  const timeDiff = selectedRoute.duration_min - standardRoute.duration_min;

  switch (routeType) {
    case 'clear_air':
      return `${timeDiff}분 더 걸리지만, 미세먼지 노출을 ${selectedRoute.pm_reduction_pct}% 줄여 더 건강하게 걸을 수 있는 경로입니다.`;
    case 'green':
      return `${timeDiff}분 더 걸리지만, 공원과 녹지를 따라 걸으며 상쾌함을 느낄 수 있는 쾌적한 경로입니다.`;
    case 'standard':
      return '가장 빠른 경로로 목적지까지 안내합니다.';
    default:
      return '선택하신 경로로 안내합니다.';
  }
}
