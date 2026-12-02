import { useEffect, useState } from "react";

const URL = "http://127.0.0.1:3000/sales";

export default function Shop() {
  const [book, setBook] = useState(null);
  const [note, setNote] = useState("");
  const [name, setName] = useState("");
  const [count, setCount] = useState("");

  useEffect(function () {
    fetch(URL)
      .then(function (res) { return res.json(); })
      .then(function (data) { setBook(data); })
      .catch(function () { setNote("The server is not answering."); });
  }, []);

  function send(method) {
    const body = { name: name };
    if (method !== "DELETE") {
      const text = count.trim();
      // digits go as a number, anything else (like "two") goes as text
      body.tins = /^[0-9]+$/.test(text) ? Number(text) : text;
    }
    fetch(URL, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data.error) {
          setNote(data.error);
          return;
        }
        setNote("");
        setBook(data);
        setName("");
        setCount("");
      })
      .catch(function () { setNote("The server is not answering."); });
  }

  if (book === null) {
    return <p className="empty">{note || "Loading"}</p>;
  }

  return (
    <div>
      <div className="header"><h1>Milk shop</h1></div>
      <div className="wrap">
        <div className="card">
          <input placeholder="Name" value={name}
            onChange={function (e) { setName(e.target.value); }} />
          <input placeholder="Tins" value={count}
            onChange={function (e) { setCount(e.target.value); }} />
          <button className="btn" onClick={function () { send("POST"); }}>Add</button>
          <div className="row-buttons">
            <button className="btn ghost" onClick={function () { send("PUT"); }}>Change</button>
            <button className="btn ghost" onClick={function () { send("DELETE"); }}>Remove</button>
          </div>
          <p className="note">{note}</p>
        </div>
        <div className="card">
          <p className="title">Book</p>
          {book.rows.length === 0 ? (
            <p className="empty">No sales yet</p>
          ) : (
            <ul className="sales">
              {book.rows.map(function (row) {
                return (
                  <li key={row.name}>
                    <span className="who">{row.name}</span>
                    <span className="tins">{row.tins} {row.tins === 1 ? "tin" : "tins"}</span>
                    <span className="cost">{row.money}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="card money">
          <span>Money</span>
          <span>{book.sum}</span>
        </div>
        <p className="roll">{book.roll}</p>
      </div>
    </div>
  );
}
