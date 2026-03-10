import { NextRequest } from "next/server";

const FLOWISE_URL =
  "https://cloud.flowiseai.com/api/v1/prediction/f36d073d-74b7-4ea4-a6de-d480aa8f0608";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const question = body.question;

    const flowiseRes = await fetch(FLOWISE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        question,
      }),
      cache: "no-store",
    });

    if (!flowiseRes.ok) {
      const details = await flowiseRes.text();
      return Response.json(
        { error: "Flowise request failed", details },
        { status: 500 }
      );
    }

    const data = await flowiseRes.json();

    return Response.json({
      text: data.text ?? "",
      sourceDocuments: data.sourceDocuments ?? [],
    });
  } catch {
    return Response.json(
      { error: "Failed to reach Flowise." },
      { status: 500 }
    );
  }
}