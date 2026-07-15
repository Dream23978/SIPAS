import { Kafka } from "kafkajs";
import nodemailer from "nodemailer";

const KAFKA_BROKER = process.env.KAFKA_BROKER || "localhost:9092";
const SMTP_HOST = process.env.SMTP_HOST || "localhost";
const SMTP_PORT = parseInt(process.env.SMTP_PORT || "1025", 10);

console.log("==================================================");
console.log(" Starting SIPAS Kafka Email Consumer...");
console.log(` Broker URL: ${KAFKA_BROKER}`);
console.log(` Maildev SMTP: ${SMTP_HOST}:${SMTP_PORT}`);
console.log("==================================================");

// Initialize Nodemailer transporter pointing to local Maildev SMTP
const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: false,
  tls: {
    rejectUnauthorized: false,
  },
});

// Initialize Kafka client
const kafka = new Kafka({
  clientId: "sipas-consumer",
  brokers: [KAFKA_BROKER],
});

const consumer = kafka.consumer({ groupId: "sipas-email-group" });

const run = async () => {
  try {
    await consumer.connect();
    console.log("Kafka Consumer connected successfully!");

    await consumer.subscribe({ topic: "email-notifications", fromBeginning: true });
    console.log(' Subscribed to topic: "email-notifications"');

    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        const rawValue = message.value?.toString();
        if (!rawValue) return;

        try {
          const emailEvent = JSON.parse(rawValue);
          const { id, to, subject, body, sender, timestamp, attachment } = emailEvent;

          console.log(`\n [Received Message] ID: ${id}`);
          console.log(`    Time: ${timestamp}`);
          console.log(`    Sender Group: ${sender}`);
          console.log(`    To: ${to}`);
          console.log(`    Subject: ${subject}`);

          const recipientList = Array.isArray(to) ? to.join(", ") : to;

          const mailAttachments = [];
          if (attachment && attachment.base64) {
            console.log(`    Attachment: ${attachment.name} (${Math.round(attachment.base64.length * 0.75 / 1024)} KB)`);
            mailAttachments.push({
              filename: attachment.name,
              content: Buffer.from(attachment.base64, "base64"),
              contentType: attachment.type || "application/pdf",
            });
          }

          const info = await transporter.sendMail({
            from: `"SIPAS Notification" <noreply@unmuhpnk.ac.id>`,
            to: recipientList,
            subject: subject,
            html: `
              <div style="font-family: 'Times New Roman', Times, serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05); background-color: #ffffff;">
                <div style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: white; padding: 28px; text-align: center;">
                  <h1 style="margin: 0; font-size: 22px; font-weight: 900; letter-spacing: 0.05em; text-transform: uppercase;">SIPAS SYSTEM</h1>
                  <p style="margin: 6px 0 0 0; font-size: 11px; opacity: 0.85; font-weight: 600; letter-spacing: 0.02em;">Universitas Muhammadiyah Pontianak</p>
                </div>
                <div style="padding: 32px 24px; color: #334155; line-height: 1.7; font-size: 14px;">
                  ${body.replace(/\n/g, "<br/>")}
                </div>
                <div style="background-color: #f8fafc; border-top: 1px solid #f1f5f9; padding: 18px 24px; text-align: center; font-size: 11px; color: #94a3b8; line-height: 1.5;">
                  Email ini dikirim secara otomatis oleh SIPAS.<br/>
                  Mohon tidak membalas email ini secara langsung.
                </div>
              </div>
            `,
            attachments: mailAttachments,
          });

          console.log(`[Email Sent] MessageId: ${info.messageId}`);
        } catch (err) {
          console.error(" Error parsing/sending email event:", err);
        }
      },
    });
  } catch (error) {
    console.error(" Kafka Consumer runtime error:", error);
    process.exit(1);
  }
};

run().catch(console.error);
