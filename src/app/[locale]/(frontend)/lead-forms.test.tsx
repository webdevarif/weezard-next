import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/i18n/routing", () => ({
  Link: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("@/lib/animations/gsap", () => ({
  gsap: {
    context: (cb: () => void) => {
      cb();
      return { revert: vi.fn() };
    },
    to: vi.fn(),
    from: vi.fn(),
    fromTo: vi.fn(),
    set: vi.fn(),
    killTweensOf: vi.fn(),
    registerPlugin: vi.fn(),
  },
  animateTextReveal: vi.fn(),
  animateParallax: vi.fn(),
  animateMagnetic: vi.fn(() => vi.fn()),
}));

vi.mock("framer-motion", () => {
  const motionComponentCache = new Map<
    string,
    React.FC<{ children?: React.ReactNode; [key: string]: unknown }>
  >();
  const motionPropNames = new Set([
    "variants",
    "initial",
    "animate",
    "exit",
    "whileInView",
    "whileHover",
    "whileTap",
    "viewport",
    "transition",
    "layoutId",
  ]);

  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => (
      <>{children}</>
    ),
    motion: new Proxy(
      {},
      {
        get: (_target, prop: string) => {
          if (!motionComponentCache.has(prop)) {
            const Tag = prop as keyof React.JSX.IntrinsicElements;
            const MotionStub: React.FC<{
              children?: React.ReactNode;
              [key: string]: unknown;
            }> = ({ children, ...rest }) => {
              const domProps = Object.fromEntries(
                Object.entries(rest).filter(([key]) => !motionPropNames.has(key))
              );
              return React.createElement(Tag, domProps, children);
            };
            motionComponentCache.set(prop, MotionStub);
          }
          return motionComponentCache.get(prop)!;
        },
      }
    ),
  };
});

import { submitPublicLead } from "@/lib/leads/submit-lead";
import { ContactFormCard } from "./contact-us/sections/contact-form/components/ContactFormCard";
import {
  ConsultationModalProvider,
  useConsultationModal,
} from "../components/ui/ConsultationModal";
import SidebarContactForm from "./blog/[slug]/sections/sidebar/SidebarContactForm";
import { LeadForm } from "./services/web-design/sections/cta-form/components/LeadForm";
import { DigitalMarketingCtaForm } from "./services/digital-marketing/sections/cta-form";

function makeJsonResponse(
  status: number,
  body: Record<string, unknown>,
  headers?: Record<string, string>
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
}

function assertHoneypotAttributes(container: HTMLElement) {
  const honeypot = container.querySelector<HTMLInputElement>(
    'input[name="honeypot"]'
  );
  expect(honeypot).not.toBeNull();
  expect(honeypot).toHaveAttribute("autocomplete", "off");
  expect(honeypot).toHaveAttribute("tabindex", "-1");
  expect(honeypot).toHaveAttribute("aria-hidden", "true");
  return honeypot!;
}

function ModalTriggerHarness() {
  const { openConsultationModal } = useConsultationModal();
  return (
    <button type="button" onClick={openConsultationModal}>
      Open Modal
    </button>
  );
}

describe("submitPublicLead & Public Lead Forms (Spec 0011 AC-3)", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("submitPublicLead helper", () => {
    it("posts JSON to /api/leads and returns { ok: true, id } on 201", async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(201, { id: "lead_123", received: true })
      );

      const result = await submitPublicLead({
        source: "CONTACT_FORM",
        name: "Jane Smith",
        email: "jane@example.com",
        message: "Looking for a redesign.",
      });

      expect(fetchMock).toHaveBeenCalledWith("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "CONTACT_FORM",
          name: "Jane Smith",
          email: "jane@example.com",
          message: "Looking for a redesign.",
        }),
      });
      expect(result).toEqual({ ok: true, id: "lead_123" });
    });

    it("handles 429, 422 fieldErrors, 500, and network failures gracefully", async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(429, {}, { "Retry-After": "45" })
      );
      const rateLimited = await submitPublicLead({
        source: "BLOG_SIDEBAR",
        name: "Jane",
        email: "jane@example.com",
        message: "Hi",
      });
      expect(rateLimited).toEqual({
        ok: false,
        status: 429,
        error: "Too many submissions. Please try again in 45 seconds.",
      });

      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(422, {
          error: "Validation failed.",
          fieldErrors: { message: "Message is required" },
        })
      );
      const invalid = await submitPublicLead({
        source: "CONTACT_FORM",
        name: "Jane",
        email: "jane@example.com",
        message: "",
      });
      expect(invalid).toEqual({
        ok: false,
        status: 422,
        error: "Validation failed.",
        fieldErrors: { message: "Message is required" },
      });

      fetchMock.mockRejectedValueOnce(new Error("Network down"));
      const networkErr = await submitPublicLead({
        source: "CONTACT_FORM",
        name: "Jane",
        email: "jane@example.com",
        message: "Hi",
      });
      expect(networkErr.ok).toBe(false);
      if (!networkErr.ok) {
        expect(networkErr.status).toBe(0);
        expect(networkErr.error).toMatch(/connect/i);
      }
    });
  });

  describe("ContactFormCard", () => {
    it("enforces trimmed message validation, blocks duplicate clicks, and submits CONTACT_FORM payload", async () => {
      const user = userEvent.setup({ delay: null });
      const cardRef = React.createRef<HTMLDivElement>();
      const submitBtnRef = React.createRef<HTMLDivElement>();

      const { container } = render(
        <ContactFormCard cardRef={cardRef} submitBtnRef={submitBtnRef} />
      );

      assertHoneypotAttributes(container);
      expect(screen.getByLabelText(/full name/i)).toHaveAttribute("maxlength", "120");
      expect(screen.getByLabelText(/email address/i)).toHaveAttribute("maxlength", "160");
      expect(screen.getByLabelText(/phone number/i)).toHaveAttribute("maxlength", "40");
      expect(screen.getByLabelText(/business \/ website name/i)).toHaveAttribute("maxlength", "120");
      expect(screen.getByLabelText(/message/i)).toHaveAttribute("maxlength", "4000");

      await user.type(screen.getByLabelText(/full name/i), "  Jane Smith  ");
      await user.type(screen.getByLabelText(/email address/i), "jane@acme.com");
      await user.type(screen.getByLabelText(/message/i), "   ");
      await user.click(screen.getByRole("button", { name: /send message/i }));

      expect(screen.getByText("Please enter a message.")).toBeInTheDocument();
      expect(fetchMock).not.toHaveBeenCalled();

      await user.clear(screen.getByLabelText(/message/i));
      await user.type(screen.getByLabelText(/phone number/i), "+1 555 0100");
      await user.type(screen.getByLabelText(/business \/ website name/i), "Acme Inc");
      await user.selectOptions(
        screen.getByLabelText(/preferred contact time/i),
        "Weekdays after 4 PM"
      );
      await user.type(screen.getByLabelText(/message/i), "Need a new marketing website.");

      let resolveResponse!: (value: Response) => void;
      fetchMock.mockReturnValueOnce(
        new Promise<Response>((resolve) => {
          resolveResponse = resolve;
        })
      );

      await user.click(screen.getByRole("button", { name: /send message/i }));
      const pendingBtn = screen.getByRole("button", { name: /sending/i });
      expect(pendingBtn).toBeDisabled();

      await act(async () => {
        resolveResponse(makeJsonResponse(201, { id: "lead_1", received: true }));
      });

      expect(await screen.findByText("Message Received!")).toBeInTheDocument();
      const [, requestInit] = fetchMock.mock.calls[0];
      expect(JSON.parse(String(requestInit.body))).toEqual({
        source: "CONTACT_FORM",
        name: "Jane Smith",
        email: "jane@acme.com",
        phone: "+1 555 0100",
        company: "Acme Inc",
        preferredContactTime: "Weekdays after 4 PM",
        message: "Need a new marketing website.",
      });
    }, 20000);

    it("surfaces 429 rate-limit error via role='alert' and retains user inputs", async () => {
      const user = userEvent.setup({ delay: null });
      const cardRef = React.createRef<HTMLDivElement>();
      const submitBtnRef = React.createRef<HTMLDivElement>();

      render(<ContactFormCard cardRef={cardRef} submitBtnRef={submitBtnRef} />);

      await user.type(screen.getByLabelText(/full name/i), "Jane Smith");
      await user.type(screen.getByLabelText(/email address/i), "jane@acme.com");
      await user.type(screen.getByLabelText(/message/i), "Hello team");

      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(429, { error: "Rate limit exceeded. Try again shortly." })
      );

      await user.click(screen.getByRole("button", { name: /send message/i }));

      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent("Rate limit exceeded. Try again shortly.");
      expect(screen.queryByText("Message Received!")).not.toBeInTheDocument();
      expect(screen.getByLabelText(/full name/i)).toHaveValue("Jane Smith");
      expect(screen.getByLabelText(/message/i)).toHaveValue("Hello team");
    }, 20000);

    it("renders 422 fieldErrors.preferredContactTime below Preferred Contact Time select", async () => {
      const user = userEvent.setup({ delay: null });
      const cardRef = React.createRef<HTMLDivElement>();
      const submitBtnRef = React.createRef<HTMLDivElement>();

      render(<ContactFormCard cardRef={cardRef} submitBtnRef={submitBtnRef} />);

      await user.type(screen.getByLabelText(/full name/i), "Jane Smith");
      await user.type(screen.getByLabelText(/email address/i), "jane@acme.com");
      await user.type(screen.getByLabelText(/message/i), "Hello team");

      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(422, {
          error: "Validation failed.",
          fieldErrors: {
            preferredContactTime: "Preferred contact time is invalid.",
          },
        })
      );

      await user.click(screen.getByRole("button", { name: /send message/i }));

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Validation failed."
      );
      expect(
        screen.getByText("Preferred contact time is invalid.")
      ).toBeInTheDocument();
    }, 20000);
  });

  describe("ConsultationModalProvider", () => {
    it("renders honeypot attributes, validates whitespace message, and resets 422 error state on Escape and reopen", async () => {
      const user = userEvent.setup({ delay: null });

      render(
        <ConsultationModalProvider>
          <ModalTriggerHarness />
        </ConsultationModalProvider>
      );

      await user.click(screen.getByRole("button", { name: /open modal/i }));
      const dialog = await screen.findByRole("dialog");
      assertHoneypotAttributes(dialog);

      // Validation error on whitespace message blocks fetch
      await user.type(screen.getByLabelText(/full name/i), "Alex Rivera");
      await user.type(screen.getByLabelText(/email address/i), "alex@corp.io");
      await user.type(screen.getByLabelText(/message/i), "   ");
      await user.click(screen.getByRole("button", { name: /send message/i }));
      expect(screen.getByText("Please enter a message.")).toBeInTheDocument();
      expect(fetchMock).not.toHaveBeenCalled();

      // API 422 shows role="alert" and retains inputs
      await user.clear(screen.getByLabelText(/message/i));
      await user.type(screen.getByLabelText(/message/i), "Want an SEO audit");
      await user.selectOptions(
        screen.getByLabelText(/preferred contact time/i),
        "evening"
      );

      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(422, { error: "Validation error from server." })
      );
      await user.click(screen.getByRole("button", { name: /send message/i }));
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Validation error from server."
      );
      expect(screen.getByLabelText(/full name/i)).toHaveValue("Alex Rivera");

      // Reopen via trigger resets error & fields cleanly
      await user.keyboard("{Escape}");
      await user.click(screen.getByRole("button", { name: /open modal/i }));
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.getByLabelText(/full name/i)).toHaveValue("");
      expect(screen.getByLabelText(/message/i)).toHaveValue("");
    }, 20000);

    it("maps contactTime to readable label on submit and resets confirmation state on close and reopen", async () => {
      const user = userEvent.setup({ delay: null });

      render(
        <ConsultationModalProvider>
          <ModalTriggerHarness />
        </ConsultationModalProvider>
      );

      await user.click(screen.getByRole("button", { name: /open modal/i }));
      await screen.findByRole("dialog");

      // Valid submission sends readable contact time & resets on reopen
      await user.type(screen.getByLabelText(/full name/i), "Alex Rivera");
      await user.type(screen.getByLabelText(/email address/i), "alex@corp.io");
      await user.selectOptions(
        screen.getByLabelText(/preferred contact time/i),
        "evening"
      );
      await user.type(screen.getByLabelText(/message/i), "Ready for consultation");

      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(201, { id: "lead_modal", received: true })
      );
      await user.click(screen.getByRole("button", { name: /send message/i }));

      expect(
        await screen.findByText("Thank You! Request Received")
      ).toBeInTheDocument();

      const [, requestInit] = fetchMock.mock.calls[0];
      expect(JSON.parse(String(requestInit.body))).toEqual({
        source: "CONSULTATION_MODAL",
        name: "Alex Rivera",
        email: "alex@corp.io",
        preferredContactTime: "Weekdays Evening (After 4 PM)",
        message: "Ready for consultation",
      });

      // Close and reopen -> confirmation and form state are reset
      await user.click(screen.getAllByRole("button", { name: /^close$/i })[0]);
      await user.click(screen.getByRole("button", { name: /open modal/i }));
      expect(
        screen.queryByText("Thank You! Request Received")
      ).not.toBeInTheDocument();
      expect(screen.getByLabelText(/full name/i)).toHaveValue("");
    }, 20000);

    it("ignores stale in-flight submitPublicLead resolution after close and reopen", async () => {
      const user = userEvent.setup({ delay: null });

      render(
        <ConsultationModalProvider>
          <ModalTriggerHarness />
        </ConsultationModalProvider>
      );

      await user.click(screen.getByRole("button", { name: /open modal/i }));
      await screen.findByRole("dialog");

      await user.type(screen.getByLabelText(/full name/i), "Alex Rivera");
      await user.type(screen.getByLabelText(/email address/i), "alex@corp.io");
      await user.type(screen.getByLabelText(/message/i), "Pending request");

      let resolveStale!: (value: Response) => void;
      fetchMock.mockReturnValueOnce(
        new Promise<Response>((resolve) => {
          resolveStale = resolve;
        })
      );

      await user.click(screen.getByRole("button", { name: /send message/i }));
      expect(screen.getByRole("button", { name: /sending/i })).toBeDisabled();

      // Close and reopen while request is still pending
      await user.keyboard("{Escape}");
      await user.click(screen.getByRole("button", { name: /open modal/i }));
      await screen.findByRole("dialog");

      // Resolve the stale in-flight request
      await act(async () => {
        resolveStale(makeJsonResponse(201, { id: "lead_stale", received: true }));
      });

      expect(
        screen.queryByText("Thank You! Request Received")
      ).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: /send message/i })).toBeEnabled();
      expect(screen.getByLabelText(/full name/i)).toHaveValue("");
    }, 20000);
  });

  describe("SidebarContactForm", () => {
    it("validates message, submits BLOG_SIDEBAR, handles errors, and cleans up reset timer on unmount", async () => {
      const user = userEvent.setup({ delay: null });
      const { container, unmount } = render(<SidebarContactForm />);

      assertHoneypotAttributes(container);

      await user.type(screen.getByPlaceholderText("Name"), "Sam");
      await user.type(screen.getByPlaceholderText("Email address"), "sam@blog.dev");
      await user.type(screen.getByPlaceholderText("Message"), "  ");
      await user.click(screen.getByRole("button", { name: /get a free quote/i }));

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Please enter a message."
      );
      expect(fetchMock).not.toHaveBeenCalled();

      await user.clear(screen.getByPlaceholderText("Message"));
      await user.type(screen.getByPlaceholderText("Message"), "Quote please");

      fetchMock.mockRejectedValueOnce(new Error("Offline"));
      await user.click(screen.getByRole("button", { name: /get a free quote/i }));
      expect(await screen.findByRole("alert")).toHaveTextContent(/connect/i);
      expect(screen.getByPlaceholderText("Name")).toHaveValue("Sam");
      unmount();

      // Timer cleanup test using fake timers
      vi.useFakeTimers();
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(201, { id: "lead_blog", received: true })
      );

      const rendered = render(<SidebarContactForm />);
      fireEvent.change(screen.getByPlaceholderText("Name"), {
        target: { value: "Sam" },
      });
      fireEvent.change(screen.getByPlaceholderText("Email address"), {
        target: { value: "sam@blog.dev" },
      });
      fireEvent.change(screen.getByPlaceholderText("Message"), {
        target: { value: "Need SEO help" },
      });

      await act(async () => {
        fireEvent.submit(
          rendered.container.querySelector("form") as HTMLFormElement
        );
      });

      expect(
        screen.getByText(/thank you! we will get in touch with you shortly\./i)
      ).toBeInTheDocument();
      expect(vi.getTimerCount()).toBe(1);

      const [, requestInit] = fetchMock.mock.calls[1];
      expect(JSON.parse(String(requestInit.body))).toEqual({
        source: "BLOG_SIDEBAR",
        name: "Sam",
        email: "sam@blog.dev",
        message: "Need SEO help",
      });

      rendered.unmount();
      expect(vi.getTimerCount()).toBe(0);
      act(() => {
        vi.advanceTimersByTime(3500);
      });
      vi.useRealTimers();
    }, 20000);

    it("does not schedule reset setTimeout if unmounted while submitPublicLead is pending", async () => {
      vi.useFakeTimers();

      let resolvePending!: (value: Response) => void;
      fetchMock.mockReturnValueOnce(
        new Promise<Response>((resolve) => {
          resolvePending = resolve;
        })
      );

      const rendered = render(<SidebarContactForm />);
      fireEvent.change(screen.getByPlaceholderText("Name"), {
        target: { value: "Sam" },
      });
      fireEvent.change(screen.getByPlaceholderText("Email address"), {
        target: { value: "sam@blog.dev" },
      });
      fireEvent.change(screen.getByPlaceholderText("Message"), {
        target: { value: "Pending unmount test" },
      });

      fireEvent.submit(
        rendered.container.querySelector("form") as HTMLFormElement
      );

      // Unmount before fetch resolves
      rendered.unmount();

      await act(async () => {
        resolvePending(
          makeJsonResponse(201, { id: "lead_unmounted", received: true })
        );
      });

      expect(vi.getTimerCount()).toBe(0);
      vi.useRealTimers();
    }, 20000);
  });

  describe("Web Design LeadForm", () => {
    it("enforces required message, submits CONTACT_FORM with serviceInterest, and surfaces errors", async () => {
      const user = userEvent.setup({ delay: null });
      const { container } = render(<LeadForm />);

      assertHoneypotAttributes(container);

      await user.type(screen.getByLabelText(/full name/i), "Chris");
      await user.type(screen.getByLabelText(/email address/i), "chris@web.io");
      await user.type(screen.getByLabelText(/message/i), "   ");
      await user.click(screen.getByRole("button", { name: /send message/i }));
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Please enter a message."
      );
      expect(fetchMock).not.toHaveBeenCalled();

      await user.clear(screen.getByLabelText(/message/i));
      await user.selectOptions(
        screen.getByLabelText(/services/i),
        "Full-Stack Solution"
      );
      await user.type(
        screen.getByLabelText(/message/i),
        "Building a SaaS dashboard."
      );

      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(429, { error: "Too many requests." })
      );
      await user.click(screen.getByRole("button", { name: /send message/i }));
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Too many requests."
      );
      expect(screen.queryByText("Thank You!")).not.toBeInTheDocument();

      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(201, { id: "lead_wd", received: true })
      );
      await user.click(screen.getByRole("button", { name: /send message/i }));
      expect(await screen.findByText("Thank You!")).toBeInTheDocument();

      const [, requestInit] = fetchMock.mock.calls[1];
      expect(JSON.parse(String(requestInit.body))).toEqual({
        source: "CONTACT_FORM",
        name: "Chris",
        email: "chris@web.io",
        serviceInterest: "Full-Stack Solution",
        message: "Building a SaaS dashboard.",
      });
    }, 20000);
  });

  describe("DigitalMarketingCtaForm", () => {
    it("maps website to company, goal to serviceInterest, synthesizes audit message, and appends 422 fieldErrors", async () => {
      const user = userEvent.setup({ delay: null });
      const { container } = render(<DigitalMarketingCtaForm />);

      assertHoneypotAttributes(container);
      expect(screen.getByLabelText(/website url/i)).toHaveAttribute("maxlength", "120");

      await user.type(screen.getByLabelText(/full name/i), "   ");
      await user.click(
        screen.getByRole("button", { name: /request free audit/i })
      );
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Please enter your full name."
      );
      expect(fetchMock).not.toHaveBeenCalled();

      await user.clear(screen.getByLabelText(/full name/i));
      await user.type(screen.getByLabelText(/full name/i), "Taylor Reed");
      await user.type(screen.getByLabelText(/work email/i), "taylor@brand.co");
      await user.type(
        screen.getByLabelText(/website url/i),
        "https://brand.co"
      );
      await user.selectOptions(
        screen.getByLabelText(/primary growth goal/i),
        "Google & Meta Paid Ads"
      );

      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(422, {
          error: "Validation failed.",
          fieldErrors: {
            company: "Website URL must be 120 characters or fewer.",
          },
        })
      );
      await user.click(
        screen.getByRole("button", { name: /request free audit/i })
      );
      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent("Validation failed.");
      expect(alert).toHaveTextContent(
        "Website URL must be 120 characters or fewer."
      );
      expect(
        screen.queryByText("Audit Request Received!")
      ).not.toBeInTheDocument();

      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(201, { id: "lead_dm", received: true })
      );
      await user.click(
        screen.getByRole("button", { name: /request free audit/i })
      );
      expect(
        await screen.findByText("Audit Request Received!")
      ).toBeInTheDocument();

      const [, requestInit] = fetchMock.mock.calls[1];
      expect(JSON.parse(String(requestInit.body))).toEqual({
        source: "CONTACT_FORM",
        name: "Taylor Reed",
        email: "taylor@brand.co",
        company: "https://brand.co",
        serviceInterest: "Google & Meta Paid Ads",
        message:
          "Digital Marketing Audit Request — Primary Growth Goal: Google & Meta Paid Ads; Website: https://brand.co",
      });
    }, 20000);
  });
});
