import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import LoginPage from "../src/pages/Auth/LoginPage";
import RegisterPage from "../src/pages/Auth/RegisterPage";
import authService from "../src/services/authService";

vi.mock("../src/context/useAuth", () => ({ useAuth: () => ({ login: vi.fn() }) }));
vi.mock("../src/services/authService", () => ({
  default: { login: vi.fn(), register: vi.fn(), googleLogin: vi.fn() },
}));
vi.mock("@react-oauth/google", () => ({ GoogleLogin: () => null }));

type Options = { callback: (token: string) => void; "error-callback"?: () => void };
let widget: Options;
const turnstile = { render: vi.fn(), reset: vi.fn(), remove: vi.fn() };

const page = (element: React.ReactElement) => render(<MemoryRouter>{element}</MemoryRouter>);
const fill = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const solve = async () => {
  await waitFor(() => expect(turnstile.render).toHaveBeenCalled());
  act(() => widget.callback("token-1"));
};
const signIn = () => screen.getByRole("button", { name: /sign in/i }) as HTMLButtonElement;

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "site-key");
  turnstile.render.mockImplementation((_el: HTMLElement, options: Options) => {
    widget = options;
    return "widget-1";
  });
  (window as any).turnstile = turnstile;
});
afterEach(() => {
  vi.unstubAllEnvs();
  delete (window as any).turnstile;
  document.querySelectorAll("script[data-turnstile]").forEach((script) => script.remove());
});

describe("login page", () => {
  it("sends the Turnstile token with the login", async () => {
    vi.mocked(authService.login).mockResolvedValue({ data: { token: "jwt", user: {} } });
    page(<LoginPage />);
    fill(/email/i, "a@b.co");
    fill(/^password/i, "secret-123");
    await solve();
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => expect(authService.login).toHaveBeenCalledWith("a@b.co", "secret-123", "token-1"));
  });

  it("keeps Sign in disabled until the security check is done", async () => {
    page(<LoginPage />);
    expect(signIn().disabled).toBe(true);
    await solve();
    expect(signIn().disabled).toBe(false);
  });

  it("resets the security check after a failed login, so the next try gets a fresh token", async () => {
    vi.mocked(authService.login).mockRejectedValue({ error: "Invalid credentials" });
    page(<LoginPage />);
    fill(/email/i, "a@b.co");
    fill(/^password/i, "wrong-pass");
    await solve();
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => expect(turnstile.reset).toHaveBeenCalledWith("widget-1"));
    expect(signIn().disabled).toBe(true);
  });

  it("explains when the security check can't load", async () => {
    delete (window as any).turnstile;
    page(<LoginPage />);
    const script = document.querySelector<HTMLScriptElement>("script[data-turnstile]");
    expect(script).not.toBeNull();
    act(() => script!.dispatchEvent(new Event("error")));
    expect(await screen.findByText(/security check could not load/i)).toBeTruthy();
  });

  it("needs no security check when no site key is configured", () => {
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "");
    page(<LoginPage />);
    expect(turnstile.render).not.toHaveBeenCalled();
    expect(signIn().disabled).toBe(false);
  });
});

describe("sign-up page", () => {
  it("sends the Turnstile token with the sign-up", async () => {
    vi.mocked(authService.register).mockResolvedValue({ data: { token: "jwt", user: {} } });
    page(<RegisterPage />);
    fill(/username/i, "student1");
    fill(/email/i, "a@b.co");
    fill(/^password/i, "secret-123");
    fill(/confirm password/i, "secret-123");
    await solve();
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    await waitFor(() => expect(authService.register).toHaveBeenCalledWith("student1", "a@b.co", "secret-123", "token-1"));
  });
});
