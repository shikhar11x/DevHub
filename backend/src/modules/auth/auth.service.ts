
import { upsertGitHubUser } from "../users/user.service";
import { encryptToken } from "../../utils/token-encryption";

interface GitHubTokenResponse {
  access_token?: string;
  error?: string;
}

interface GitHubProfile {
  id: number;
  login: string;
  name: string | null;
  email: string | null;
  avatar_url: string;
  bio: string | null;
  html_url: string;
}

interface GitHubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
}

export const authenticateGitHubUser = async (code: string) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const callbackUrl = process.env.GITHUB_CALLBACK_URL;

  if (!clientId || !clientSecret || !callbackUrl) {
    throw new Error("GitHub OAuth environment variables are missing");
  }

  // Exchange authorization code for access token.
  const tokenResponse = await fetch(
    "https://github.com/login/oauth/access_token",
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: callbackUrl,
      }),
    }
  );

  const tokenData =
    (await tokenResponse.json()) as GitHubTokenResponse;

  if (!tokenResponse.ok || !tokenData.access_token) {
    throw new Error(tokenData.error || "GitHub token exchange failed");
  }

  const accessToken = tokenData.access_token;

  const headers = {
    Authorization: `Bearer ${accessToken}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "DevHub",
  };

  // Fetch GitHub profile.
  const profileResponse = await fetch("https://api.github.com/user", {
    headers,
  });

  if (!profileResponse.ok) {
    throw new Error("Unable to fetch GitHub profile");
  }

  const profile =
    (await profileResponse.json()) as GitHubProfile;

  // Fetch verified email if profile email is private.
  let email = profile.email;

  if (!email) {
    const emailResponse = await fetch(
      "https://api.github.com/user/emails",
      { headers }
    );

    if (emailResponse.ok) {
      const emails = (await emailResponse.json()) as GitHubEmail[];

      email =
        emails.find((item) => item.primary && item.verified)?.email ??
        null;
    }
  }

  return upsertGitHubUser({
    githubId: String(profile.id),
    githubUsername: profile.login,
    name: profile.name ?? "",
    email,
    avatarUrl: profile.avatar_url,
    bio: profile.bio ?? "",
    profileUrl: profile.html_url,
    githubAccessTokenEncrypted: encryptToken(accessToken),
  });
};
