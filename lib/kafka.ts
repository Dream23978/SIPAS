import { Kafka, Producer } from "kafkajs";

const KAFKA_BROKER = process.env.KAFKA_BROKER || "localhost:9092";

const globalForKafka = global as unknown as {
  kafka: Kafka | undefined;
  producer: Producer | undefined;
};

export const kafka = globalForKafka.kafka ?? new Kafka({
  clientId: "sipas-app",
  brokers: [KAFKA_BROKER],
});

if (process.env.NODE_ENV !== "production") {
  globalForKafka.kafka = kafka;
}

export const getKafkaProducer = async (): Promise<Producer> => {
  if (!globalForKafka.producer) {
    const producer = kafka.producer();
    await producer.connect();
    globalForKafka.producer = producer;
  }
  return globalForKafka.producer;
};

export async function produceKafkaMessage(topic: string, message: any) {
  try {
    const producer = await getKafkaProducer();
    await producer.send({
      topic,
      messages: [
        {
          key: message.id || undefined,
          value: JSON.stringify(message),
        },
      ],
    });
    console.log(`[Kafka Producer] Message sent to topic "${topic}":`, message);
    return { success: true };
  } catch (error) {
    console.error(`[Kafka Producer] Error producing message to topic "${topic}":`, error);
    throw error;
  }
}
