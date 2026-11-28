import { useState, useEffect } from "react";
import type { UserProfile as UserProfileType } from "../types/UserProfile";
import { useAuth } from "../context/useAuth";
import { useParams } from "react-router";

function UserProfile() {
  const { id } = useParams(); //url profile ID
  const [user, setUser] = useState<UserProfileType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedBio, setEditedBio] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);
  const { userId } = useAuth(); //authenticated user's ID
  const [isSaving, setIsSaving] = useState(false);

  const isOwner = userId !== null && userId === Number(id);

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

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch(`http://localhost:3000/api/users/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bio: editedBio }),
      });
      const data = await response.json();

      if (!response.ok) {
        setSaveError(data.error);
        return;
      }

      setUser(data);
      setIsEditing(false);
      setSaveError(null);
    } catch {
      setSaveError("Unable to save profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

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
      {isOwner && !isEditing && (
        <button
          type="button"
          onClick={() => {
            setEditedBio(user.bio ?? "");
            setSaveError(null);
            setIsEditing(true);
          }}
        >
          Edit Profile
        </button>
      )}
      {isOwner && isEditing && (
        <button
          type="button"
          onClick={() => {
            setIsEditing(false);
            setSaveError(null);
          }}
        >
          Cancel
        </button>
      )}
      {isOwner && isEditing && (
        <>
          <textarea
            value={editedBio}
            onChange={(event) => setEditedBio(event.target.value)}
            maxLength={500}
          />
          <p>{editedBio.length} / 500 characters</p>
        </>
      )}

      {saveError && <p role="alert">{saveError}</p>}
      {isOwner && isEditing && (
        <button type="button" onClick={handleSave} disabled={isSaving}>
          Save Changes
        </button>
      )}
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

export function UserProfileWithKey() {
  const { id } = useParams();

  return <UserProfile key={id} />;
}

export default UserProfile;
