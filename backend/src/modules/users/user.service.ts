
import { User } from "./user.model";

export interface GitHubUserProfile {
  githubId: string;
  githubUsername: string;
  githubAccessTokenEncrypted: string;
  name?: string;
  email?: string | null;
  avatarUrl?: string;
  bio?: string;
  profileUrl?: string;
}

/**
 * Creates a new user or updates an existing GitHub user.
 */
export const upsertGitHubUser = async (
  profile: GitHubUserProfile
) => {
  return User.findOneAndUpdate(
    { githubId: profile.githubId },
    {
      $set: {
        githubUsername: profile.githubUsername,
        githubAccessTokenEncrypted: profile.githubAccessTokenEncrypted,
        name: profile.name ?? "",
        email: profile.email ?? null,
        avatarUrl: profile.avatarUrl ?? "",
        bio: profile.bio ?? "",
        profileUrl: profile.profileUrl ?? "",
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );
};

/**
 * Finds a user using their GitHub ID.
 */
export const getUserByGitHubId = async (githubId: string) => {
  return User.findOne({ githubId });
};
