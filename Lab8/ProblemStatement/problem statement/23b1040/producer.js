const { Kafka } = require("kafkajs");
const {
  KAFKA_BROKER,
  STOCK_DATA_TOPIC,
  INITIAL_STOCK_PRICES,
  JUMP_SIZE,
  TIME_INTERVAL_MS,
} = require("../config");

async function createProducer() {
  // TODO-1: Create and connect a KafkaJS producer, return it
  const kafka = new Kafka({brokers : [KAFKA_BROKER]});
  const producer = kafka.producer();
  await producer.connect();
  return producer;
}

function generateNewPrice(currentPrice, jumpSize) {
  // TODO-2: Return a new price using a uniform random walk in [-jumpSize, +jumpSize];
  //         if the result is negative, return the original price unchanged
  let newPrice = currentPrice + (Math.random()*2 - 1)*jumpSize;
  if (newPrice < 0) {newPrice = currentPrice;}
  return newPrice;
}

async function runProducer() {
  // TODO-3: Every TIME_INTERVAL_MS, pick a random stock, update its price,
  //         and publish { stock, price } to STOCK_DATA_TOPIC with the timestamp as the message key
  const producer = await createProducer();
  const stocks = {...INITIAL_STOCK_PRICES};
  const stock_names = Object.keys(stocks);
  setInterval(async() => {
    const chosen_stock = stock_names[Math.floor(Math.random() * stock_names.length)];
    const newPrice = parseFloat(generateNewPrice(stocks[chosen_stock], JUMP_SIZE[chosen_stock]).toFixed(2));
    stocks[chosen_stock] = newPrice;
    const message = {stock : chosen_stock.toLowerCase(), price : newPrice};
    await producer.send({topic : STOCK_DATA_TOPIC, messages : [ {key : Date.now().toString(), value : JSON.stringify(message)} ]});
  }, TIME_INTERVAL_MS);
}

runProducer().catch(console.error);
