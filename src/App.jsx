
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const initialPeople = ["Aman", "Mohit"];
const removedPeople = ["Riya", "Karan"];

const categories = [
  "Food",
  "Travel",
  "Shopping",
  "Rent",
  "Entertainment",
  "Other",
];

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function getInitialPeople() {
  const saved = readStorage("splitEasyPeople", initialPeople);

  const filtered = saved.filter(
    (person) =>
      !removedPeople.some(
        (removed) => removed.toLowerCase() === person.toLowerCase()
      )
  );

  return filtered.length >= 2 ? filtered : initialPeople;
}

function App() {
  const [people, setPeople] = useState(getInitialPeople);

  const [expenses, setExpenses] = useState(() => {
    const saved = readStorage("splitEasyExpenses", []);

    return saved.filter(
      (item) =>
        !removedPeople.some(
          (removed) =>
            removed.toLowerCase() === item.paidBy.toLowerCase()
        )
    );
  });

  const [dark, setDark] = useState(() =>
    readStorage("splitEasyDark", false)
  );

  const [newPerson, setNewPerson] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(initialPeople[0]);
  const [category, setCategory] = useState("Food");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem("splitEasyPeople", JSON.stringify(people));
  }, [people]);

  useEffect(() => {
    localStorage.setItem("splitEasyExpenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("splitEasyDark", JSON.stringify(dark));
  }, [dark]);

  useEffect(() => {
    if (!people.includes(paidBy)) {
      setPaidBy(people[0] || "");
    }
  }, [people, paidBy]);

  const notify = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2500);
  };

  const total = expenses.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const share = people.length ? total / people.length : 0;

  const filteredExpenses = useMemo(() => {
    return expenses.filter((item) => {
      const matchesSearch =
        item.description.toLowerCase().includes(search.toLowerCase()) ||
        item.paidBy.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        filter === "All" || item.category === filter;

      return matchesSearch && matchesCategory;
    });
  }, [expenses, search, filter]);

  const balances = people.map((person) => {
    const paid = expenses
      .filter((item) => item.paidBy === person)
      .reduce((sum, item) => sum + item.amount, 0);

    return {
      name: person,
      paid,
      balance: paid - share,
    };
  });

  const formatMoney = (value) =>
    "₹" +
    value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const addPerson = (e) => {
    e.preventDefault();

    const name = newPerson.trim();

    if (!name) return;

    if (people.length >= 6) {
      notify("Maximum 6 members allowed");
      return;
    }

    if (
      people.some(
        (person) => person.toLowerCase() === name.toLowerCase()
      )
    ) {
      notify("This member already exists");
      return;
    }

    if (
      removedPeople.some(
        (person) => person.toLowerCase() === name.toLowerCase()
      )
    ) {
      notify("This name is not allowed");
      return;
    }

    setPeople([...people, name]);
    setPaidBy(name);
    setNewPerson("");

    notify(`${name} added successfully!`);
  };

  const removePerson = (name) => {
    const hasExpenses = expenses.some(
      (item) => item.paidBy === name
    );

    if (hasExpenses) {
      notify("Delete this member's expenses first");
      return;
    }

    if (people.length <= 2) {
      notify("Keep at least 2 members in the group");
      return;
    }

    const updated = people.filter((person) => person !== name);

    setPeople(updated);

    if (paidBy === name) {
      setPaidBy(updated[0]);
    }

    notify(`${name} removed`);
  };

  const addExpense = (e) => {
    e.preventDefault();

    if (!description.trim() || !amount || Number(amount) <= 0) {
      notify("Enter a valid description and amount");
      return;
    }

    if (!people.includes(paidBy)) {
      notify("Please select a group member");
      return;
    }

    const newExpense = {
      id: Date.now(),
      description: description.trim(),
      amount: Number(amount),
      paidBy,
      category,
      date: new Date().toISOString(),
    };

    setExpenses((old) => [newExpense, ...old]);

    setDescription("");
    setAmount("");
    setCategory("Food");

    notify("Expense added successfully!");
  };

  const deleteExpense = (id) => {
    setExpenses((old) =>
      old.filter((item) => item.id !== id)
    );

    notify("Expense deleted");
  };

  const categoryTotals = categories.map((name) => ({
    name,
    amount: expenses
      .filter((item) => item.category === name)
      .reduce((sum, item) => sum + item.amount, 0),
  }));

  const largestCategory = categoryTotals.reduce(
    (best, item) =>
      item.amount > best.amount ? item : best,
    { name: "None", amount: 0 }
  );

  return (
    <div className={`app ${dark ? "dark" : ""}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <span>
            Split<span className="brand-accent">Easy</span>
          </span>
        </div>

        <p className="side-label">WORKSPACE</p>

        <div className="side-link active">
          <span>▦</span> Overview
        </div>

        <div className="side-link">
          <span>♧</span> Group expenses
        </div>

        <div className="side-link">
          <span>⇄</span> Balances
        </div>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✦</div>
            <strong>Split smarter.</strong>
            <p>Make every shared expense easier.</p>
          </div>

          <div className="profile">
            <div className="profile-avatar">M</div>
            <div>
              <strong>My Workspace</strong>
              <span>Personal group</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="breadcrumb">WORKSPACE / OVERVIEW</p>
            <h2>Dashboard</h2>
          </div>

          <div className="top-actions">
            <button
              className="theme-button"
              onClick={() => setDark(!dark)}
              title="Toggle theme"
            >
              {dark ? "☀ Light mode" : "☾ Dark mode"}
            </button>

            <div className="top-avatar">M</div>
          </div>
        </header>

        <section className="welcome-banner">
          <div>
            <span className="welcome-tag">
              ✦ YOUR MONEY, ORGANIZED
            </span>

            <h1>
              Good things happen
              <br />
              when we <span>split together.</span>
            </h1>

            <p>
              Track group expenses, share costs and stay on top of every rupee.
            </p>
          </div>

          <div className="banner-art">
            <div className="art-circle">₹</div>
            <div className="art-small">✦</div>
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card featured">
            <div className="stat-top">
              <span>Total group spending</span>
              <span className="stat-icon">₹</span>
            </div>

            <h2>{formatMoney(total)}</h2>
            <p>↗ All recorded expenses</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Group members</span>
              <span className="stat-icon purple">♧</span>
            </div>

            <h2>{people.length}</h2>
            <p>People sharing expenses</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Equal share</span>
              <span className="stat-icon green">⇄</span>
            </div>

            <h2>{formatMoney(share)}</h2>
            <p>Per member contribution</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Largest category</span>
              <span className="stat-icon orange">◈</span>
            </div>

            <h2 className="category-stat">
              {largestCategory.name}
            </h2>

            <p>{formatMoney(largestCategory.amount)} spent</p>
          </div>
        </section>

        <section className="dashboard-grid">
          <div className="card members-card">
            <div className="card-heading">
              <div>
                <p className="section-label">YOUR PEOPLE</p>
                <h3>Group members</h3>
              </div>

              <span className="pill">{people.length} / 6</span>
            </div>

            <div className="member-list">
              {people.map((person, index) => (
                <div className="member-row" key={person}>
                  <div className={`member-avatar color-${index % 5}`}>
                    {person.charAt(0).toUpperCase()}
                  </div>

                  <div className="member-name">
                    <strong>{person}</strong>
                    <span>Group member</span>
                  </div>

                  <button
                    className="remove-member"
                    onClick={() => removePerson(person)}
                    title={`Remove ${person}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <form className="inline-form" onSubmit={addPerson}>
              <input
                value={newPerson}
                onChange={(e) => setNewPerson(e.target.value)}
                placeholder="Add a friend's name"
                maxLength={30}
              />

              <button disabled={people.length >= 6}>
                + Add
              </button>
            </form>

            <p className="helper-text">
              Add between 2 and 6 members.
            </p>
          </div>

          <div className="card add-card">
            <div className="card-heading">
              <div>
                <p className="section-label">NEW TRANSACTION</p>
                <h3>Add an expense</h3>
              </div>

              <span className="pill purple-pill">＋ New</span>
            </div>

            <form className="expense-form" onSubmit={addExpense}>
              <label>Expense description</label>

              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Dinner at restaurant"
                required
              />

              <div className="form-two">
                <div>
                  <label>Amount (₹)</label>

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <label>Category</label>

                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {categories.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>
              </div>

              <label>Paid by</label>

              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                required
              >
                {people.map((person) => (
                  <option key={person} value={person}>
                    {person}
                  </option>
                ))}
              </select>

              <button className="submit-button" type="submit">
                + Add expense
              </button>
            </form>
          </div>
        </section>

        <section className="card expenses-card">
          <div className="card-heading expense-heading">
            <div>
              <p className="section-label">TRANSACTION HISTORY</p>
              <h3>Recent expenses</h3>
            </div>

            <span className="pill">{expenses.length} total</span>
          </div>

          <div className="filters">
            <input
              className="search-input"
              placeholder="⌕  Search expenses or members..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option>All</option>

              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          {filteredExpenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">₹</div>

              <h3>
                {expenses.length
                  ? "No matching expenses"
                  : "No expenses yet"}
              </h3>

              <p>
                {expenses.length
                  ? "Try another search or category."
                  : "Add your first expense to get started."}
              </p>
            </div>
          ) : (
            <div className="expense-table">
              <div className="table-header">
                <span>DESCRIPTION</span>
                <span>CATEGORY</span>
                <span>PAID BY</span>
                <span>AMOUNT</span>
                <span>ACTION</span>
              </div>

              {filteredExpenses.map((item) => (
                <div className="table-row" key={item.id}>
                  <div className="expense-description">
                    <div className="expense-symbol">₹</div>

                    <div>
                      <strong>{item.description}</strong>

                      <span>
                        {new Date(item.date).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <span className="category-badge">
                    {item.category}
                  </span>

                  <span className="paid-name">{item.paidBy}</span>

                  <strong className="amount-cell">
                    {formatMoney(item.amount)}
                  </strong>

                  <button
                    className="delete-button"
                    onClick={() => deleteExpense(item.id)}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card balances-card">
          <div className="card-heading">
            <div>
              <p className="section-label">FINANCIAL SUMMARY</p>
              <h3>Who owes whom?</h3>
            </div>

            <span className="pill green-pill">Live balances</span>
          </div>

          <div className="balance-grid">
            {balances.map((person) => (
              <div className="balance-item" key={person.name}>
                <div className="balance-user">
                  <div className="member-avatar">
                    {person.name.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <strong>{person.name}</strong>
                    <span>Paid {formatMoney(person.paid)}</span>
                  </div>
                </div>

                <div className="balance-value">
                  <strong
                    className={
                      person.balance > 0.005
                        ? "positive"
                        : person.balance < -0.005
                        ? "negative"
                        : ""
                    }
                  >
                    {person.balance > 0.005
                      ? `Gets ${formatMoney(person.balance)}`
                      : person.balance < -0.005
                      ? `Owes ${formatMoney(Math.abs(person.balance))}`
                      : "Settled"}
                  </strong>

                  <span>Equal share: {formatMoney(share)}</span>
                </div>
              </div>
            ))}
          </div>

          <p className="helper-text">
            Positive balance means money to receive. Negative balance means money to pay.
          </p>
        </section>

        <footer className="footer">
          <div className="brand">
            <div className="brand-icon small-brand">S</div>

            <span>
              Split<span className="brand-accent">Easy</span>
            </span>
          </div>

          <p>Made with care. Spend together, stress less. ✦</p>
        </footer>
      </main>

      {toast && <div className="toast">✓ {toast}</div>}
    </div>
  );
}

export default App;
