import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { mockRequestPasswordReset } = vi.hoisted(() => ({
  mockRequestPasswordReset: vi.fn(),
}));

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: {
    requestPasswordReset: mockRequestPasswordReset,
  },
}));

import ForgotPasswordForm from "./ForgotPasswordForm";

describe("ForgotPasswordForm (AC-4, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("submits reset request with /admin/reset-password redirect and renders confirmation state", async () => {
    const user = userEvent.setup();
    mockRequestPasswordReset.mockResolvedValueOnce({ data: { status: true }, error: null });

    render(<ForgotPasswordForm />);

    await user.type(screen.getByLabelText("Email address"), "admin@weezard.co");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(mockRequestPasswordReset).toHaveBeenCalledWith({
      email: "admin@weezard.co",
      redirectTo: "/admin/reset-password",
    });
    expect(
      await screen.findByRole("heading", { name: "Check your email" })
    ).toBeInTheDocument();
  });

  it("displays error alert on 429 or server error instead of fake confirmation", async () => {
    const user = userEvent.setup();
    mockRequestPasswordReset.mockResolvedValueOnce({ error: { status: 500 } });

    render(<ForgotPasswordForm />);

    await user.type(screen.getByLabelText("Email address"), "admin@weezard.co");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to process your reset request right now. Please try again."
    );
    expect(
      screen.queryByRole("heading", { name: "Check your email" })
    ).not.toBeInTheDocument();

    mockRequestPasswordReset.mockResolvedValueOnce({ error: { status: 429 } });
    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Too many reset requests. Please wait a minute before trying again."
    );
  });
});
