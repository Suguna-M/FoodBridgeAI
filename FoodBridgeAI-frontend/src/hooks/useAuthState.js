import { useSyncExternalStore } from "react";

const USER_STORAGE_KEYS = ["token", "role", "email", "name", "userId"];
const EMPTY_AUTH_STATE = JSON.stringify({ token: null, role: null });

function getValidToken() {
    const token = localStorage.getItem("token");

    if (!token || token === "null" || token === "undefined") {
        return null;
    }

    try {
        const payload = token.split(".")[1];
        if (!payload) {
            return null;
        }

        const base64Payload = payload
            .replace(/-/g, "+")
            .replace(/_/g, "/")
            .padEnd(Math.ceil(payload.length / 4) * 4, "=");
        const claims = JSON.parse(atob(base64Payload));
        const expiration = Number(claims.exp);

        return Number.isFinite(expiration) && expiration * 1000 > Date.now()
            ? token
            : null;
    } catch {
        return null;
    }
}

function getAuthSnapshot() {
    if (typeof window === "undefined") {
        return EMPTY_AUTH_STATE;
    }

    const token = getValidToken();
    return JSON.stringify({
        token,
        role: token ? localStorage.getItem("role") : null,
    });
}

function subscribeToAuthChanges(onChange) {
    if (typeof window === "undefined") {
        return () => {};
    }

    window.addEventListener("authChange", onChange);
    window.addEventListener("storage", onChange);

    return () => {
        window.removeEventListener("authChange", onChange);
        window.removeEventListener("storage", onChange);
    };
}

function dispatchAuthChange() {
    window.dispatchEvent(new Event("authChange"));
}

export function useAuthState() {
    const snapshot = useSyncExternalStore(
        subscribeToAuthChanges,
        getAuthSnapshot,
        () => EMPTY_AUTH_STATE
    );

    return JSON.parse(snapshot);
}

export function saveAuthState({ token, role, email, name, userId }) {
    USER_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));

    localStorage.setItem("token", token);
    if (role) localStorage.setItem("role", role);
    if (email) localStorage.setItem("email", email);
    if (name) localStorage.setItem("name", name);
    if (userId !== undefined && userId !== null) {
        localStorage.setItem("userId", String(userId));
    }

    dispatchAuthChange();
}

export function clearAuthState() {
    USER_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    dispatchAuthChange();
}
