import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function CreateGroup() {

    // TODO: Use useState to manage:
    // 1. Group name
    // 2. Friend list
    // 3. Selected friends
    const [name, setName] = useState('');
    const [friends, setFriends] = useState([]);
    const [selectedFriends, setSelectedFriends] = useState([]);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    // TODO: Fetch the friend list of the logged-in user
    // - Call GET /friends API
    // - Include credentials
    // - Store the response in friends state
    // - Handle error cases
    useEffect(() => {
        // Implement logic here
        const fetchFriends = async () => {
        try {
            const res = await fetch("http://localhost:4000/friends", {
            credentials: "include",
            });

            if (!res.ok) {
            throw new Error("Failed to fetch friends");
            }

            const data = await res.json();
            setFriends(data);
        } catch (err) {
            console.error(err);
            setError("Failed to load friends");
        }
        };
        fetchFriends();
    }, []);

    // TODO: Implement handleCreateGroup function
    // - Prevent default form submission
    // - Validate group name
    // - Call POST /groups API with:
    //   { name, member_ids }
    // - Navigate to /groups on success
    const handleCreateGroup = async (e) => {
        // Implement logic here
        e.preventDefault();

        if (!name.trim()) {
        alert("Group name is required");
        return;
        }

        try {
        const res = await fetch("http://localhost:4000/groups", {
            method: "POST",
            headers: {
            "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
            name,
            member_ids: selectedFriends,
            }),
        });

        if (!res.ok) {
            throw new Error("Failed to create group");
        }

        navigate("/groups");
        } catch (err) {
        console.error(err);
        alert("Failed to create group");
        }
    };

    // TODO: Implement toggleFriend function
    // - Add/remove friend ID from selectedFriends array
    const toggleFriend = (id) => {
        // Implement logic here
        setSelectedFriends((prev) =>
        prev.includes(id)
            ? prev.filter((fid) => fid !== id)
            : [...prev, id]
        );
    };

    return (
        <div style={{ padding: "20px" }}>
        <h1>Create New Group</h1>

        <form onSubmit={handleCreateGroup}>
            <div style={{ marginBottom: "15px" }}>
            <label>Group Name</label>
            <br />
            <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ padding: "6px", width: "100%" }}
            />
            </div>

            <h3>Select Members</h3>

            {friends.length === 0 ? (
            <p>
                No friends found. <Link to="/friends">Add friends</Link>
            </p>
            ) : (
            <ul style={{ listStyle: "none", padding: 0 }}>
                {friends.map((f) => (
                <li key={f.user_id}>
                    <label>
                    <input
                        type="checkbox"
                        checked={selectedFriends.includes(f.user_id)}
                        onChange={() => toggleFriend(f.user_id)}
                    />
                    {" "}
                    {f.username}
                    </label>
                </li>
                ))}
            </ul>
            )}

            <div style={{ marginTop: "20px" }}>
            <button
                type="submit"
                style={{
                padding: "8px 14px",
                backgroundColor: "#28a745",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                marginRight: "10px",
                }}
            >
                Create Group
            </button>

            <button
                type="button"
                onClick={() => navigate("/groups")}
                style={{
                padding: "8px 14px",
                backgroundColor: "#6c757d",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                }}
            >
                Cancel
            </button>
            </div>
        </form>
        </div>
    );
}

export default CreateGroup;
