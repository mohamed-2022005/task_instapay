import React, { useState, useRef, useEffect } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function App() {
  // refs
  const amountRef = useRef();

  // user
  const [userInfo] = useState({ name: "mohamed hesham" });

  // theme
  const [darkMode, setDarkMode] = useState(true);

  // balance & transactions
  const [balance, setBalance] = useState(5000);
  const [showBalance, setShowBalance] = useState(false);
  const [transactions, setTransactions] = useState([
    {
      beforeBalance: 3000,
      amount: 2000,
      type: "deposit",
      date: "2025-11-10 10:12",
      afterBalance: 5000,
    },
  ]);

  // passcode
  const [passcode] = useState("1234"); // يمكنك تغييره
  const [enteredCode, setEnteredCode] = useState("");
  const [requirePasscode, setRequirePasscode] = useState(false);

  // notifications
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info"); // "success", "error", "info"

  // interest
  const INTEREST_THRESHOLD = 10000;
  const INTEREST_RATE = 0.05; // 5%
  const [interestAdded, setInterestAdded] = useState(false);

  // helper: add transaction
  const pushTransaction = (tx) => {
    setTransactions((prev) => [tx, ...prev]);
  };

  // show message for 3 seconds
  const showAlert = (msg, type = "info") => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(""), 3000);
  };

  const deposit = () => {
    const amount = Number(amountRef.current.value);
    if (!amount || amount <= 0) return showAlert("Enter a valid amount", "error");

    const before = balance;
    const after = Number((before + amount).toFixed(2));

    setBalance(after);

    pushTransaction({
      beforeBalance: before,
      amount,
      type: "deposit",
      date: new Date().toLocaleString(),
      afterBalance: after,
    });

    amountRef.current.value = "";
    showAlert("Deposit successful", "success");
  };

  const withdrawConfirmed = () => {
    const amount = Number(amountRef.current.value);
    if (!amount || amount <= 0) return showAlert("Enter a valid amount", "error");
    if (amount > balance) return showAlert("Insufficient funds", "error");

    const before = balance;
    const after = Number((before - amount).toFixed(2));

    setBalance(after);

    pushTransaction({
      beforeBalance: before,
      amount,
      type: "withdraw",
      date: new Date().toLocaleString(),
      afterBalance: after,
    });

    amountRef.current.value = "";
    showAlert("Withdraw successful", "success");
    setRequirePasscode(false);
    setEnteredCode("");
  };

  const withdraw = () => {
    // require passcode first
    setRequirePasscode(true);
  };

  const checkPasscodeAndWithdraw = () => {
    if (enteredCode === passcode) {
      withdrawConfirmed();
    } else {
      showAlert("Wrong passcode", "error");
    }
  };

  // toggle
  const toggleShowBalance = () => setShowBalance((s) => !s);

  // interest effect
  useEffect(() => {
    if (balance > INTEREST_THRESHOLD && !interestAdded) {
      const bonus = Number((balance * INTEREST_RATE).toFixed(2));
      const newBalance = Number((balance + bonus).toFixed(2));

      const tx = {
        beforeBalance: balance,
        amount: bonus,
        type: "interest",
        date: new Date().toLocaleString(),
        afterBalance: newBalance,
      };

      const t = setTimeout(() => {
        setBalance(newBalance);
        pushTransaction(tx);
        showAlert(`Interest added: ${bonus}`, "success");
        setInterestAdded(true);
      }, 300);

      return () => clearTimeout(t);
    } else if (balance <= INTEREST_THRESHOLD && interestAdded) {
      setInterestAdded(false);
    }
  }, [balance, interestAdded]);

  // prepare data for chart (last 10 transactions)
  const chartData = transactions.slice(0, 10).map((t, i) => ({
    name: `#${transactions.length - i}`,
    amount: t.amount,
    type: t.type,
  }));

  // دالة لاختيار اللون حسب نوع العملية
  const getColor = (type) => {
    if (type === "deposit") return "#22c55e"; // أخضر
    if (type === "withdraw") return "#ef4444"; // أحمر
    if (type === "interest") return "#eab308"; // أصفر
    return "#3b82f6"; // أزرق افتراضي
  };

  return (
    <div className={darkMode ? "min-h-screen bg-gray-900 text-white" : "min-h-screen bg-gray-100 text-gray-900"}>
      <div className="container mx-auto p-6">
        {/* header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-semibold">Instapay Pro</h2>
            <p className="text-sm opacity-80">Welcome, {userInfo.name}</p>
          </div>

          <div className="flex items-center gap-3">
            <button className="btn btn-ghost" onClick={() => setDarkMode((d) => !d)}>
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>
            <div className="rounded-md p-2 border">
              <div className="text-xs opacity-80">Balance</div>
              <div className="text-lg font-bold">{showBalance ? balance : "*****"}</div>
            </div>
          </div>
        </div>

        {/* stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className={darkMode ? "p-4 rounded shadow bg-gray-800" : "p-4 rounded shadow bg-white"}>
            <div className="text-sm">Total Balance</div>
            <div className="text-2xl font-bold">${balance}</div>
          </div>

          <div className={darkMode ? "p-4 rounded shadow bg-gray-800" : "p-4 rounded shadow bg-white"}>
            <div className="text-sm">Transactions</div>
            <div className="text-2xl font-bold">{transactions.length}</div>
          </div>

          <div className={darkMode ? "p-4 rounded shadow bg-gray-800" : "p-4 rounded shadow bg-white"}>
            <div className="text-sm">Last Action</div>
            <div className="text-2xl font-bold">{transactions[0] ? transactions[0].type : "-"}</div>
          </div>
        </div>

        {/* actions */}
        <div className="p-4 rounded shadow mb-6">
          <div className="flex flex-col md:flex-row gap-3 items-center">
            <input ref={amountRef} className="input input-bordered " placeholder="Enter amount" />

            <button className="btn btn-success" onClick={deposit}>
              Deposit
            </button>

            <button
              className="btn btn-error"
              onClick={() => {
                const val = Number(amountRef.current.value);
                if (!val || val <= 0) return showAlert("Enter a valid amount", "error");
                setRequirePasscode(true);
              }}
            >
              Withdraw
            </button>

            <button className="btn btn-neutral" onClick={toggleShowBalance}>
              {showBalance ? "Hide Balance" : "Show Balance"}
            </button>

            <button
              className="btn btn-outline"
              onClick={() => {
                setTransactions([]);
                showAlert("Transactions cleared", "info");
              }}
            >
              Clear Transactions
            </button>
          </div>

          {/* رسالة التنبيه */}
          {message && (
            <div
              className={`mt-3 p-2 rounded ${
                messageType === "success"
                  ? "bg-green-600 text-white"
                  : messageType === "error"
                  ? "bg-red-600 text-white"
                  : "bg-yellow-500 text-black"
              }`}
            >
              {message}
            </div>
          )}
        </div>

        {/* passcode modal */}
        {requirePasscode && (
          <div className="p-4 rounded shadow mb-6 bg-red-50 text-black">
            <div className="flex gap-3 items-center text-white">
              <input
                type="password"
                className="input input-bordered"
                placeholder="Enter passcode to confirm"
                value={enteredCode}
                onChange={(e) => setEnteredCode(e.target.value)}
              />
              <button className="btn btn-error" onClick={checkPasscodeAndWithdraw}>
                Confirm Withdraw
              </button>

              <button
                className="btn"
                onClick={() => {
                  setRequirePasscode(false);
                  setEnteredCode("");
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* chart + list */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={darkMode ? "p-4 rounded shadow bg-gray-800" : "p-4 rounded shadow bg-white"}>
            <h3 className="font-semibold mb-3">Recent Transactions</h3>
            {transactions.length === 0 ? (
              <div className="text-sm opacity-80">No transactions yet</div>
            ) : (
              <div className="overflow-auto max-h-72">
                <table className="table w-full">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Before</th>
                      <th>Amount</th>
                      <th>Type</th>
                      <th>After</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((t, idx) => (
                      <tr
                        key={idx}
                        className={
                          t.type === "withdraw"
                            ? "text-red-400"
                            : t.type === "interest"
                            ? "text-yellow-300"
                            : ""
                        }
                      >
                        <td>{idx + 1}</td>
                        <td>{t.beforeBalance}</td>
                        <td>{t.amount}</td>
                        <td>
                          <span
                            className={
                              t.type === "withdraw"
                                ? "badge badge-error"
                                : t.type === "deposit"
                                ? "badge badge-success"
                                : "badge badge-warning"
                            }
                          >
                            {t.type}
                          </span>
                        </td>
                        <td>{t.afterBalance}</td>
                        <td className="text-xs">{t.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div
            className={darkMode ? "p-4 rounded shadow bg-gray-800 col-span-2" : "p-4 rounded shadow bg-white col-span-2"}
          >
            <h3 className="font-semibold mb-3">Activity Chart (last 10)</h3>
            {chartData.length === 0 ? (
              <div className="text-sm opacity-70">No data for chart</div>
            ) : (
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {chartData.map((entry, index) => (
                      <Bar
                        key={`bar-${index}`}
                        dataKey="amount"
                        fill={getColor(entry.type)}
                        barSize={20}
                        radius={[5, 5, 0, 0]}
                        data={[entry]}
                      />
                    ))}
                    <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 text-xs opacity-70">
          Tip: passcode default is <code>1234</code>. Change it in the component for production.
        </div>
      </div>
    </div>
  );
}
