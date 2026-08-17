import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function GroupDetails({ user }) {
    const { id } = useParams();

    const [group, setGroup] = useState(null);
    const [members, setMembers] = useState([]);
    const [expenses, setExpenses] = useState([]);

    // Add Expense State
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [paidBy, setPaidBy] = useState(null);
    const [splitWith, setSplitWith] = useState([]);

    // ---------------- FETCH DATA ----------------
    const fetchData = async () => {
        try {
            const groupRes = await fetch(`http://localhost:4000/groups/${id}`, {
                credentials: "include"
            });
            const groupData = await groupRes.json();

            setGroup(groupData.group);
            setMembers(groupData.members);

            const expenseRes = await fetch(
                `http://localhost:4000/groups/${id}/expenses`,
                { credentials: "include" }
            );
            const expenseData = await expenseRes.json();
            setExpenses(expenseData);

        } catch (err) {
            console.error("Error fetching group data:", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    // Set default paidBy AFTER members load
    useEffect(() => {
        if (members.length > 0 && paidBy === null) {
            setPaidBy(members[0].user_id);
        }
    }, [members]);

    // ---------------- TOGGLE SPLIT MEMBER ----------------
    const toggleSplitMember = (uid) => {
        const userId = Number(uid);

        if (splitWith.includes(userId)) {
            setSplitWith(splitWith.filter(id => id !== userId));
        } else {
            setSplitWith([...splitWith, userId]);
        }
    };

    // ---------------- ADD EXPENSE ----------------
    const handleAddExpense = async (e) => {
        e.preventDefault();

        if (!description || !amount || paidBy === null || splitWith.length === 0) {
            alert("Please fill all fields and select members to split with");
            return;
        }

        const total = parseFloat(amount);
        const splitAmount = total / splitWith.length;

        const splits = splitWith.map(uid => ({
            user_id: uid,
            share_amount: splitAmount
        }));

        try {
            const res = await fetch("http://localhost:4000/expenses", {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    group_id: id,
                    description,
                    amount: total,
                    paid_by: paidBy,
                    splits
                })
            });

            if (!res.ok) {
                alert("Failed to add expense");
                return;
            }

            // Reset form
            setDescription('');
            setAmount('');
            setSplitWith([]);

            fetchData();

        } catch (err) {
            console.error("Error adding expense:", err);
        }
    };

    // ---------------- UI ----------------
    if (!group) {
        return <h2>Loading...</h2>;
    }

    return (
        <div style={{ padding: "20px" }}>
            <h2>{group.name}</h2>

            <hr />

            <h3>Add Expense</h3>
            <form onSubmit={handleAddExpense}>

                <input
                    type="text"
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
                <br /><br />

                <input
                    type="number"
                    placeholder="Amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                />
                <br /><br />

                <label>Paid By: </label>
                <select
                    value={paidBy ?? ''}
                    onChange={(e) => setPaidBy(Number(e.target.value))}
                >
                    {members.map(member => (
                        <option key={member.user_id} value={member.user_id}>
                            {member.username}
                        </option>
                    ))}
                </select>

                <br /><br />

                <h4>Split With:</h4>
                {members.map(member => (
                    <div key={member.user_id}>
                        <label>
                            <input
                                type="checkbox"
                                checked={splitWith.includes(member.user_id)}
                                onChange={() => toggleSplitMember(member.user_id)}
                            />
                            {member.username}
                        </label>
                    </div>
                ))}

                {splitWith.length > 0 && amount && (
                    <p>
                        Each pays: ₹
                        {(parseFloat(amount) / splitWith.length).toFixed(2)}
                    </p>
                )}

                <br />
                <button type="submit">Add Expense</button>
            </form>

            <hr />

            <h3>Expense History</h3>

            {expenses.length === 0 ? (
                <p>No expenses yet.</p>
            ) : (
                <ul>
                    {expenses.map(exp => (
                        <li key={exp.expense_id}>
                            <strong>{exp.description}</strong> — ₹{exp.amount}
                            <br />
                            Paid by: {exp.paid_by_name}
                            <br />
                            Date: {new Date(exp.created_at).toLocaleString()}
                            <br /><br />
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default GroupDetails;
