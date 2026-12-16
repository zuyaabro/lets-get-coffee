import { API_URL } from "../config/api";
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
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const isOwner = userId !== null && userId === Number(id);

  useEffect(() => {
    const controller = new AbortController(); //request cancellation

    const fetchUser = async () => {
      setLoading(true);
      setError(null);
      setUser(null);

      try {
        const response = await fetch(`${API_URL}/api/users/${id}`, {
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
      const response = await fetch(`${API_URL}/api/users/${id}`, {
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

  const handleImageUpload = async () => {
    if (!selectedImage) {
      return;
    }

    setUploadError(null);

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", selectedImage);

      const response = await fetch(
        `${API_URL}/api/users/${id}/profile-picture`,
        {
          method: "PATCH",
          credentials: "include",
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setUploadError(data.error ?? "Unable to upload profile picture.");
        return;
      }

      setUser(data);
      setSelectedImage(null);
    } catch (error) {
      console.error("Profile picture upload failed:", error);
    } finally {
      setIsUploading(false);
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
      {isOwner && (
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;

            const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

            if (file && !allowedTypes.includes(file.type)) {
              alert("Only JPEG, PNG, and WebP images are allowed.");
              setSelectedImage(null);
              event.target.value = "";
              return;
            }

            if (file && file.size > 5 * 1024 * 1024) {
              alert("Profile pictures must be 5 MB or smaller.");
              setSelectedImage(null);
              event.target.value = "";
              return;
            }

            setSelectedImage(file);
          }}
        />
      )}
      {isOwner && selectedImage && <p>Selected image: {selectedImage.name}</p>}
      {isOwner && (
        <button
          type="button"
          onClick={handleImageUpload}
          disabled={!selectedImage || isUploading}
        >
          {isUploading ? "Uploading..." : "Upload Picture"}
        </button>
      )}
      {isOwner && uploadError && <p role="alert">{uploadError}</p>}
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
