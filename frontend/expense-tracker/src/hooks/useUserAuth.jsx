import { useContext } from "react";
import { UserContext } from "../context/userContext";

/** Access the authenticated user and session helpers. */
export const useUserAuth = () => useContext(UserContext);
