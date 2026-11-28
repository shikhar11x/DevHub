
import mongoose, { Schema, InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    githubId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    githubUsername: {
      type: String,
      required: true,
      trim: true,
    },

    githubAccessTokenEncrypted: {
      type: String,
      required: true,
      select: false,
    },

    name: {
      type: String,
      trim: true,
      default: "",
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
    },

    avatarUrl: {
      type: String,
      default: "",
    },

    bio: {
      type: String,
      default: "",
    },

    profileUrl: {
      type: String,
      default: "",
    },

    preferences: {
      theme: {
        type: String,
        enum: ["dark", "light", "system"],
        default: "dark",
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export type UserDocument = InferSchemaType<typeof userSchema>;

export const User =
  mongoose.models.User || mongoose.model("User", userSchema);
