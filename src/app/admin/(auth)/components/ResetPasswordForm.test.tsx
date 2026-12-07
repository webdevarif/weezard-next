import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { mockResetPassword } = vi.hoisted(() => ({
  mockResetPassword: vi.fn(),
}));

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: {
    resetPassword: mockResetPassword,
  },
}));

import ResetPasswordForm from "./ResetPasswordForm";

describe("ResetPasswordForm (AC-4)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders invalid/expired state on INVALID_TOKEN or missing token with forgot-password link", () => {
    const { rerender } = render(<ResetPasswordForm errorCode="INVALID_TOKEN" />);

    expect(
      screen.getByRole("heading", { name: "Reset link is invalid or expired" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Request new reset link" })
    ).toHaveAttribute("href", "/admin/forgot-password");

    rerender(<ResetPasswordForm />);
    expect(
      screen.getByRole("heading", { name: "Reset link is invalid or expired" })
    ).toBeInTheDocument();
  });

  it("validates matching passwords and submits reset token on valid input", async () => {
    const user = userEvent.setup();
    mockResetPassword.mockResolvedValueOnce({ data: { status: true }, error: null });

    render(<ResetPasswordForm token="valid-reset-token" />);

    await user.type(screen.getByLabelText("New password"), "newpass123");
    await user.type(screen.getByLabelText("Confirm new password"), "mismatch123");
    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Passwords do not match."
    );
    expect(mockResetPassword).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText("Confirm new password"));
    await user.type(screen.getByLabelText("Confirm new password"), "newpass123");
    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(mockResetPassword).toHaveBeenCalledWith({
      newPassword: "newpass123",
      token: "valid-reset-token",
    });
    expect(
      await screen.findByRole("heading", { name: "Password updated" })
    ).toBeInTheDocument();
  });

  it("rejects short passwords under 8 chars and displays API reset errors", async () => {
    const user = userEvent.setup();
    mockResetPassword.mockResolvedValueOnce({
      error: { message: "Token expired" },
    });

    render(<ResetPasswordForm token="expired-token" />);

    await user.type(screen.getByLabelText("New password"), "short");
    await user.type(screen.getByLabelText("Confirm new password"), "short");
    await user.click(screen.getByRole("button", { name: "Update password" }));
    expect(mockResetPassword).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText("New password"));
    await user.clear(screen.getByLabelText("Confirm new password"));
    await user.type(screen.getByLabelText("New password"), "validpass123");
    await user.type(screen.getByLabelText("Confirm new password"), "validpass123");
    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Token expired");
  });
});
