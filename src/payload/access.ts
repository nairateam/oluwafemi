import type { Access } from "payload";

export const anyone: Access = () => true;

export const loggedIn: Access = ({ req: { user } }) => Boolean(user);

// Signed-in editors see drafts; the public only sees published documents.
export const publishedOrLoggedIn: Access = ({ req: { user } }) => {
  if (user) return true;
  return { _status: { equals: "published" } };
};
