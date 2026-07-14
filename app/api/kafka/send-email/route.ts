import { NextResponse } from "next/server";
import { produceKafkaMessage } from "@/lib/kafka";

export async function POST(request: Request) {
  try {
    const payloadJson = await request.json();
    const { to, subject, emailBody, sender, attachment } = payloadJson;

    if (!to || !subject || !emailBody || !sender) {
      return NextResponse.json(
        { error: "Missing required fields: to, subject, emailBody, sender" },
        { status: 400 }
      );
    }

    const emailEvent = {
      id: `EMAIL-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      to,
      subject,
      body: emailBody,
      sender,
      attachment,
      timestamp: new Date().toISOString(),
    };

    // Send message to Kafka
    await produceKafkaMessage("email-notifications", emailEvent);

    return NextResponse.json({
      success: true,
      message: "Email event published to Kafka successfully",
      data: emailEvent,
    });
  } catch (error: any) {
    console.error("[API Kafka Send Email] Failed:", error);
    return NextResponse.json(
      {
        error: "Failed to publish email event to Kafka",
        details: error?.message || String(error),
      },
      { status: 500 }
    );
  }
}
