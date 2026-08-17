import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function Dashboard({user}) {

    // TODO: Use useState to manage:
    // 1. User balances
    // 2. Friend list
    const [balances, setBalances] = useState([]);
    const [friends, setFriends] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // TODO: Use useState to manage settle-up form inputs
    // 1. User to settle with
    // 2. Settlement amount
    const [settleTo, setSettleTo] = useState('');
    const [settleAmount, setSettleAmount] = useState('');

    // TODO: Implement fetchData function
    // - Fetch balances using GET /balances
    // - Fetch friends using GET /friends
    // - Include credentials in API calls
    // - Update respective state variables
    // - Handle failure cases
    const fetchData = async () => {
        // Implement logic here
        try {
        setLoading(true);
        setError("");

        const [balancesRes, friendsRes] = await Promise.all([
            fetch("http://localhost:4000/balances", {
            credentials: "include",
            }),
            fetch("http://localhost:4000/friends", {
            credentials: "include",
            }),
        ]);

        if (!balancesRes.ok) {
            throw new Error("Failed to fetch balances");
        }

        if (!friendsRes.ok) {
            throw new Error("Failed to fetch friends");
        }

        const balancesData = await balancesRes.json();
        const friendsData = await friendsRes.json();

        setBalances(balancesData);
        setFriends(friendsData);
        } catch (err) {
        console.error(err);
        setError("Failed to load dashboard data");
        } finally {
        setLoading(false);
        }
    };


    const handleLogout = async () => {
    try {
        const res = await fetch("http://localhost:4000/logout", {
        method: "POST",
        credentials: "include",
        });

        if (!res.ok) {
        throw new Error("Logout failed");
        }

        // Reload app so App.jsx re-checks session
        window.location.href = "/login";
    } catch (err) {
        console.error(err);
        alert("Failed to logout");
    }
    };

    // TODO: Fetch dashboard data on component mount
    useEffect(() => {
        // Call fetchData here
        fetchData();
    }, []);

    // TODO: Implement handleSettleUp function
    // - Prevent default form submission
    // - Validate settleTo and settleAmount
    // - Call POST /settle API with:
    //   { to_user, amount }
    // - Refresh balances on success
    // - Show appropriate success/error messages
    const handleSettleUp = async (toUserId, amount) => {
        // Implement logic here
        try {
        const res = await fetch("http://localhost:4000/settle", {
            method: "POST",
            headers: {
            "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
            to_user: toUserId,
            amount: Math.abs(amount),
            }),
        });

        if (!res.ok) {
            throw new Error("Settlement failed");
        }

        // Refresh balances after success
        fetchData();
        } catch (err) {
        console.error(err);
        alert("Failed to settle up");
        }
    };

    if (loading) {
        return <h2 style={{ textAlign: "center" }}>Loading dashboard...</h2>;
    }

    if (error) {
        return <h2 style={{ color: "red", textAlign: "center" }}>{error}</h2>;
    }
    return (
        <div style={{ padding: "20px" }}>
        {/* Header */}
        <div
        style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
        }}
        >
        <div>
            <h1>Dashboard</h1>
            <p>Hello <strong>{user.username}</strong> 👋</p>
        </div>

        <button
            onClick={handleLogout}
            style={{
            padding: "8px 14px",
            backgroundColor: "#dc3545",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            }}
        >
            Logout
        </button>
        </div>

        {/* Balances Section */}
        <h2>Your Balances</h2>

        {balances.length === 0 ? (
            <p>No balances to show</p>
        ) : (
            <ul style={{ listStyle: "none", padding: 0 }}>
            {balances.map((b) => (
                <li
                key={b.user_id}
                style={{
                    border: "1px solid #ccc",
                    padding: "10px",
                    marginBottom: "10px",
                    borderRadius: "6px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
                >
                <div>
                    <strong>{b.username}</strong>
                    <p
                    style={{
                        color: b.balance >= 0 ? "green" : "red",
                        margin: 0,
                    }}
                    >
                    {b.balance >= 0
                        ? `Owes you ₹${b.balance}`
                        : `You owe ₹${Math.abs(b.balance)}`}
                    </p>
                </div>

                {/* Settle Up button only if YOU owe money */}
                {b.balance < 0 && (
                    <button
                    onClick={() => handleSettleUp(b.user_id, b.balance)}
                    style={{
                        padding: "6px 12px",
                        backgroundColor: "#007bff",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                    }}
                    >
                    Settle Up
                    </button>
                )}
                </li>
            ))}
            </ul>
        )}

        {/* Quick Links */}
        <hr />
        <h3>Quick Links</h3>
        <ul>
            <li>
            <Link to="/friends">Friends</Link>
            </li>
            <li>
            <Link to="/groups">Groups</Link>
            </li>
            <li>
            <Link to="/groups/create">Create Group</Link>
            </li>
        </ul>
        </div>
    );
    }

export default Dashboard;