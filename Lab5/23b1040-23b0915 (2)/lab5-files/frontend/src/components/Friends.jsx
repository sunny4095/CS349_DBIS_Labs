import React, { useEffect, useState } from 'react';

function Friends() {

    // TODO: Use useState to manage:
    // 1. Friend list
    // 2. Search query
    // 3. Search results
    const [friends, setFriends] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [error, setError] = useState("");

    // TODO: Implement fetchFriends function
    // - Call GET /friends API
    // - Include credentials
    // - Update friends state
    const fetchFriends = async () => {
        // Implement logic here
        try {
        setError("");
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
        setError("Could not load friends");
        }
    };

    // TODO: Fetch friend list on component mount
    useEffect(() => {
        // Call fetchFriends here
        fetchFriends();
    }, []);

    // TODO: Implement handleSearch function
    // - Prevent default form submission
    // - Call GET /users/search?q=<query>
    // - Update searchResults state
    const handleSearch = async (e) => {
        // Implement logic here
    e.preventDefault();

    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      setError("");
      const res = await fetch(
        `http://localhost:4000/users/search?q=${encodeURIComponent(
          searchQuery
        )}`,
        {
          credentials: "include",
        }
      );

      if (!res.ok) {
        throw new Error("Search failed");
      }

      const data = await res.json();
      setSearchResults(data);
    } catch (err) {
      console.error(err);
      setError("User search failed");
    }
    };

    // TODO: Implement addFriend function
    // - Call POST /friends/add API with friend_id
    // - Clear search input and results on success
    // - Refresh friend list
    const addFriend = async (friendId) => {
        // Implement logic here
        try {
        setError("");
        const res = await fetch("http://localhost:4000/friends/add", {
            method: "POST",
            headers: {
            "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({ friend_id: friendId }),
        });

        if (!res.ok) {
            throw new Error("Failed to add friend");
        }

        setSearchQuery("");
        setSearchResults([]);

        fetchFriends();
        } catch (err) {
        console.error(err);
        setError("Could not add friend");
        }
    };

    // TODO: (Optional) Implement settle-up logic per friend
    // - This can redirect to dashboard or open a modal
    const handleSettle = async (friendId, amount, currency) => {
        // Optional implementation
    };


  return (
    <div style={{ padding: "20px" }}>
      <h1>Friends</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* Current Friends */}
      <h2>Your Friends</h2>

      {friends.length === 0 ? (
        <p>You have no friends yet.</p>
      ) : (
        <ul>
          {friends.map((f) => (
            <li key={f.user_id}>{f.username}</li>
          ))}
        </ul>
      )}

      <hr />

      {/* Search Users */}
      <h2>Add Friends</h2>

      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search by username"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <ul style={{ marginTop: "10px" }}>
          {searchResults.map((u) => (
            <li
              key={u.user_id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "5px",
              }}
            >
              <span>{u.username}</span>
              <button onClick={() => addFriend(u.user_id)}>
                Add Friend
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Friends;
