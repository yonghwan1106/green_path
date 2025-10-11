import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('query');

    if (!query || query.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const clientId = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID;
    const clientSecret = process.env.NAVER_MAP_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      console.error('Naver Maps API credentials not found');
      return NextResponse.json(
        { error: 'API configuration error' },
        { status: 500 }
      );
    }

    // Naver Maps Geocoding API
    const response = await axios.get(
      'https://naveropenapi.apigw.ntruss.com/map-geocode/v2/geocode',
      {
        params: {
          query: query,
        },
        headers: {
          'X-NCP-APIGW-API-KEY-ID': clientId,
          'X-NCP-APIGW-API-KEY': clientSecret,
        },
      }
    );

    if (response.data.addresses && response.data.addresses.length > 0) {
      const places = response.data.addresses.slice(0, 5).map((addr: { roadAddress?: string; jibunAddress: string; x: string; y: string }) => ({
        name: addr.roadAddress || addr.jibunAddress,
        address: addr.jibunAddress,
        location: {
          lat: parseFloat(addr.y),
          lng: parseFloat(addr.x),
        },
      }));

      return NextResponse.json({ results: places });
    }

    return NextResponse.json({ results: [] });
  } catch (error) {
    console.error('Error in geocode API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch geocoding results' },
      { status: 500 }
    );
  }
}
