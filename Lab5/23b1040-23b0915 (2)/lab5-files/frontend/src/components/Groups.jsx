import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Groups() {

    // TODO: Use useState to manage group list
    const [groups, setGroups] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // TODO: Implement fetchData function
    // - Call GET /groups API
    // - Include credentials
    // - Update groups state
    // - Handle error cases
    const fetchData = async () => {
        // Implement logic here
        try {
        setLoading(true);
        setError("");

        const res = await fetch("http://localhost:4000/groups", {
            credentials: "include",
        });

        if (!res.ok) {
            throw new Error("Failed to fetch groups");
        }

        const data = await res.json();
        setGroups(data);
        } catch (err) {
        console.error(err);
        setError("Failed to load groups");
        } finally {
        setLoading(false);
        }
    };

    // TODO: Fetch group list on component mount
    useEffect(() => {
        // Call fetchData here
        fetchData();
    }, []);

    if (loading) {
        return <h2 style={{ textAlign: "center" }}>Loading groups...</h2>;
    }

    if (error) {
        return <h2 style={{ color: "red", textAlign: "center" }}>{error}</h2>;
    }

    return (
        <div style={{ padding: "20px" }}>
        <div
            style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
            }}
        >
            <h1>Your Groups</h1>

            <button
            onClick={() => navigate("/groups/create")}
            style={{
                padding: "8px 14px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
            }}
            >
            Create New Group
            </button>
        </div>

        {groups.length === 0 ? (
            <p>You are not part of any groups yet.</p>
        ) : (
            <ul style={{ listStyle: "none", padding: 0 }}>
            {groups.map((group) => (
                <li
                key={group.group_id}
                onClick={() => navigate(`/group/${group.group_id}`)}
                style={{
                    border: "1px solid #ccc",
                    padding: "12px",
                    marginBottom: "10px",
                    borderRadius: "6px",
                    cursor: "pointer",
                }}
                >
                <strong>{group.name}</strong>
                </li>
            ))}
            </ul>
        )}

        <Link to="/">← Back to Dashboard</Link>
        </div>
    );
}

export default Groups;
