import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { FORECAST_SQL, forecastParameters, parseForecastCriteria, toForecastResult } from '@/lib/forecast';

export async function POST(request: Request) {
  let criteria;
  try {
    criteria = parseForecastCriteria(await request.json());
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error && !(error instanceof SyntaxError) ? error.message : 'Enter valid search criteria.',
    }, { status: 400 });
  }
  try {
    const query = {
      text: FORECAST_SQL,
      values: forecastParameters(criteria),
      query_timeout: 8000,
    };
    const result = await getPool().query(query);
    return NextResponse.json(toForecastResult(result.rows[0], criteria));
  } catch (error) {
    console.error('Notification forecast unavailable:', error instanceof Error ? error.name : 'Unknown error');
    return NextResponse.json(
      { error: 'The forecast is unavailable right now. Try again shortly.' }, { status: 502 },
    );
  }
}
