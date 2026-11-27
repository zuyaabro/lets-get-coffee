import { useState, useEffect } from "react";
import type { UserProfile as UserProfileType } from "../types/UserProfile";

import { useParams } from "react-router";

function UserProfile() {
  const { id } = useParams();
  const [user, setUser] = useState<UserProfileType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController(); //request cancellation

    const fetchUser = async () => {
      setLoading(true);
      setError(null);
      setUser(null);

      try {
        const response = await fetch(`http://localhost:3000/api/users/${id}`, {
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          setUser(null);
          setError(data.error);
          return;
        }
        setUser(data);
      } catch {
        if (controller.signal.aborted) {
          return;
        }
        setUser(null);
        setError("Unable to load profile. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchUser();

    return () => {
      controller.abort(); //cancel previous request
    };
  }, [id]);

  if (loading) {
    return <p>Loading profile...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (!user) {
    return <p>Profile unavailable.</p>;
  }

  return (
    <div>
      <h1>User Profile {id} </h1>
      <h2>{user.username}</h2>
      <p>{user.bio ?? "No bio yet"}</p>
      {user.profile_picture_url && (
        <img
          src={user.profile_picture_url}
          alt={`${user.username}'s profile picture`}
        />
      )}
      <p>Member since: {new Date(user.created_at).toLocaleDateString()}</p>
      <p>Reviews coming soon!</p>
    </div>
  );
}

export default UserProfile;
