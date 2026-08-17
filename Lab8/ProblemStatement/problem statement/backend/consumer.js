
const { Kafka } = require("kafkajs");
const {
  KAFKA_BROKER,
  STOCK_DATA_TOPIC,
  CONSUMER_INTERVAL_MS,
} = require("../config");

let stockBuffer = {};

async function createConsumer() {
  // TODO-1: Create, connect, and subscribe a KafkaJS consumer to STOCK_DATA_TOPIC; return it
  const kafka = new Kafka({brokers: [KAFKA_BROKER]});
  const consumer = kafka.consumer({ groupId: "stock-consumer-group" });
  await consumer.connect();
  await consumer.subscribe({topic: STOCK_DATA_TOPIC, fromBeginning: false});
  return consumer;
}

async function createStatsProducer() {
  // TODO-2: Create and connect a KafkaJS producer (for publishing stats); return it
  const kafka = new Kafka({brokers: [KAFKA_BROKER]});
  const producer = kafka.producer();
  await producer.connect();
  return producer;
}

function computeStats(priceEntries) {
  // TODO-3: Compute and return { low, high, mean, opening, closing, mar } from the price entries
  //         MAR = average of |p[i]-p[i-1]| / p[i] for i = 1..n-1
  const prices = priceEntries.map(e => e.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const sum = prices.reduce((a, b) => a + b, 0);
  const mean = sum / prices.length;
  const opening = prices[0];
  const closing = prices[prices.length - 1];
  let mar = 0;
  if (prices.length > 1) {
    let total = 0;
    for (let i = 1; i < prices.length; i++) {
      total += Math.abs(prices[i] - prices[i - 1]) / prices[i];
    }
    mar = total / (prices.length - 1);
  }

  return {low, high, mean, opening, closing, mar};
}

async function processAndPublishStats(producer) {
  // TODO-4: For each stock in stockBuffer, compute stats and publish to <stock>_stats topic
  //         with key=timestamp, value=JSON stats object; then clear the buffer
  const timestamp = new Date().toISOString();
  for (const stock of Object.keys(stockBuffer)) {
    const entries = stockBuffer[stock];
    if (entries.length === 0) continue;
    const stats = computeStats(entries);
    await producer.send({
      topic: `${stock}_stats`,
      messages: [
        {
          key: timestamp,
          value: JSON.stringify(stats),
        },
      ],
    });
  }
  stockBuffer = {};
}

async function runConsumer() {
  const consumer = await createConsumer();
  const statsProducer = await createStatsProducer();

  setInterval(() => {
    processAndPublishStats(statsProducer);
  }, CONSUMER_INTERVAL_MS);

  await consumer.run({
    eachMessage: async ({ message }) => {
      try {
        const data = JSON.parse(message.value.toString());
        const stock = data.stock;
        const price = data.price;
        const timestamp = message.key
          ? message.key.toString()
          : new Date().toISOString();

        if (!stockBuffer[stock]) {
          stockBuffer[stock] = [];
        }
        stockBuffer[stock].push({ price, timestamp });

        console.log(`Buffered: ${stock} @ $${price}`);
      } catch (err) {
        console.error("Error processing message:", err.message);
      }
    },
  });
}

runConsumer().catch(console.error);
