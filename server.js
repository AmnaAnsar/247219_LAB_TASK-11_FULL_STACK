
const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
const { checkLine } = require("./check");

const PRICE = 249;
const DB = "milkshop";
const COLLECTION = "sales";
const PATH = "/sales";
const KEY = "tins";
const ROLL = "247219";
const MISSING = "That name is not in the book.";

const client = new MongoClient("mongodb://127.0.0.1:27017");

function guard(fn) {
  return function (req, res, next) {
    fn(req, res).catch(next);
  };
}

async function main() {
  await client.connect();
  const collection = client.db(DB).collection(COLLECTION);

  async function book() {
    const rows = await collection.find({}).toArray();
    let sum = 0;

    for (let i = 0; i < rows.length; i++) {
      sum = sum + rows[i].money;
    }

    return {
      roll: ROLL,
      price: PRICE,
      rows: rows,
      sum: sum
    };
  }

  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use(function (req, res, next) {
    console.log(req.method + " " + req.path);
    next();
  });

  app.get(PATH, guard(async function (req, res) {
    res.json(await book());
  }));

  app.post(PATH, guard(async function (req, res) {
    if (!req.is("json")) {
      res.status(400).json({
        roll: ROLL,
        error: "Send JSON."
      });
      return;
    }

    const body = req.body || {};
    const checked = checkLine(body.name, body[KEY], PRICE, KEY);

    if (checked.error) {
      res.status(400).json({
        roll: ROLL,
        error: checked.error
      });
      return;
    }

    await collection.insertOne(checked.line);
    res.status(201).json(await book());
  }));

  app.put(PATH, guard(async function (req, res) {
    if (!req.is("json")) {
      res.status(400).json({
        roll: ROLL,
        error: "Send JSON."
      });
      return;
    }

    const body = req.body || {};
    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!name) {
      res.status(400).json({
        roll: ROLL,
        error: "Type a name."
      });
      return;
    }

    const found = await collection.findOne({ name: name });

    if (!found) {
      res.status(404).json({
        roll: ROLL,
        error: MISSING
      });
      return;
    }

    const checked = checkLine(name, body[KEY], PRICE, KEY);

    if (checked.error) {
      res.status(400).json({
        roll: ROLL,
        error: checked.error
      });
      return;
    }

    await collection.updateOne(
      { name: name },
      { $set: checked.line }
    );

    res.json(await book());
  }));

  app.delete(PATH, guard(async function (req, res) {
    if (!req.is("json")) {
      res.status(400).json({
        roll: ROLL,
        error: "Send JSON."
      });
      return;
    }

    const body = req.body || {};
    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!name) {
      res.status(400).json({
        roll: ROLL,
        error: "Type a name."
      });
      return;
    }

    const found = await collection.findOne({ name: name });

    if (!found) {
      res.status(404).json({
        roll: ROLL,
        error: MISSING
      });
      return;
    }

    await collection.deleteOne({ name: name });
    res.json(await book());
  }));

  app.use(function (req, res) {
    res.status(404).json({
      roll: ROLL,
      error: "That path is not on this server."
    });
  });

  app.use(function (err, req, res, next) {
    if (err.type === "entity.parse.failed") {
      res.status(400).json({
        roll: ROLL,
        error: "Send JSON."
      });
      return;
    }

    res.status(500).json({
      roll: ROLL,
      error: "The server could not finish this request."
    });
  });

  app.listen(3000, "0.0.0.0", function () {
    console.log("Listening on http://127.0.0.1:3000/sales");
  });
}

main().catch(function (err) {
  console.error(err);
  process.exit(1);
});
