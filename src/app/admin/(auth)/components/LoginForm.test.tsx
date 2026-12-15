import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { mockReplace, mockRefresh, mockSignInEmail } = vi.hoisted(() => ({
  mockReplace: vi.fn(),
  mockRefresh: vi.fn(),
  mockSignInEmail: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    refresh: mockRefresh,
  }),
}));

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: {
    signIn: {
      email: mockSignInEmail,
    },
  },
}));

import LoginForm from "./LoginForm";

describe("LoginForm (AC-1, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("submits credentials and redirects to a validated /admin path on success", async () => {
    const user = userEvent.setup();
    mockSignInEmail.mockResolvedValueOnce({ data: { user: { id: "1" } }, error: null });

    render(<LoginForm nextPath="/admin/pages?draft=1" />);

    await user.type(screen.getByLabelText("Email address"), "admin@weezard.co");
    await user.type(screen.getByLabelText("Password"), "admin123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(mockSignInEmail).toHaveBeenCalledWith({
      email: "admin@weezard.co",
      password: "admin123",
    });
    expect(mockReplace).toHaveBeenCalledWith("/admin/pages?draft=1");
    expect(mockRefresh).toHaveBeenCalled();
  });

  it("falls back to /admin when nextPath is an open redirect", async () => {
    const user = userEvent.setup();
    mockSignInEmail.mockResolvedValueOnce({ data: { user: { id: "1" } }, error: null });

    render(<LoginForm nextPath="//evil.com" />);

    await user.type(screen.getByLabelText("Email address"), "admin@weezard.co");
    await user.type(screen.getByLabelText("Password"), "admin123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(mockReplace).toHaveBeenCalledWith("/admin");
  });

  it("shows a generic error on invalid credentials and a rate limit message on 429", async () => {
    const user = userEvent.setup();
    mockSignInEmail.mockResolvedValueOnce({ error: { status: 401 } });

    render(<LoginForm />);

    await user.type(screen.getByLabelText("Email address"), "admin@weezard.co");
    await user.type(screen.getByLabelText("Password"), "wrongpass");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password. Please try again."
    );

    mockSignInEmail.mockResolvedValueOnce({ error: { status: 429 } });
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Too many sign-in attempts. Please wait a minute and try again."
    );
  });
});
