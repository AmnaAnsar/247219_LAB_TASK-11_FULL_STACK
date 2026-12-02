// Wipes the sales collection and writes the morning book: Hina 2, Omar 1, Sana 3.
// Run once. Running it again deletes any later sale (Ali included).
const { MongoClient } = require("mongodb");

const PRICE = 249;
const DB = "milkshop";
const COLLECTION = "sales";

async function main() {
  const client = new MongoClient("mongodb://127.0.0.1:27017");
  await client.connect();
  const collection = client.db(DB).collection(COLLECTION);
  await collection.deleteMany({});
  const morning = [
    { name: "Hina", tins: 2 },
    { name: "Omar", tins: 1 },
    { name: "Sana", tins: 3 }
  ];
  let sum = 0;
  const docs = morning.map(function (row) {
    const money = row.tins * PRICE;
    sum = sum + money;
    return { name: row.name, tins: row.tins, money: money };
  });
  await collection.insertMany(docs);
  console.log("Morning book. Sum " + sum);
  await client.close();
}

main().catch(function (err) {
  console.error(err);
  process.exit(1);
});
