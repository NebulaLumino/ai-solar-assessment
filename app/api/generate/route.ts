import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const apiKey = process.env.DEEPSEEK_API_KEY || '';

    const systemPrompt = `You are an expert solar energy consultant. Generate a comprehensive solar panel installation assessment report in markdown format. Include: recommended system size (kW), annual production estimate (kWh) by month, detailed cost analysis (equipment, installation, permits, interconnection), payback period calculation, federal/state/local incentive eligibility breakdown (ITC, SRECs, net metering), environmental impact (tons CO2 avoided per year), and installer selection criteria with questions to ask. Format as a professional report with sections, tables, and actionable recommendations.`;

    const userPrompt = `Generate a solar panel installation assessment for the following property:\n\nLocation/Address: ${body.location}\nRoof Orientation and Pitch: ${body.roofOrientation}\nRoof Size (sq ft): ${body.roofSize}\nCurrent Electricity Bill ($/month): ${body.electricityBill}\nShading Factors: ${body.shadingFactors}\nProperty Ownership: ${body.propertyOwnership}\nAvailable Incentives: ${body.availableIncentives}\nNet Metering Availability: ${body.netMetering}\n\nProvide a professional solar assessment report.`;

    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${error}` }, { status: 500 });
    }

    const data = await response.json();
    const report = data.choices?.[0]?.message?.content || 'No report generated.';
    return NextResponse.json({ report });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}