import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { useRouter } from "next/navigation";
import Layout from "../Layout";
import { useAuth } from "@/context/AuthContext";
import "@testing-library/jest-dom";

// Mock Next.js router
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));
const mockPush = jest.fn();
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;

// Mock AuthContext
jest.mock("@/context/AuthContext");
const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

// Mock Next.js Link component
jest.mock("next/link", () => {
  return function MockLink({ children, href, className }: any) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  };
});

describe("Layout", () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({
      push: mockPush,
      replace: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
      prefetch: jest.fn(),
    } as any);

    jest.clearAllMocks();
  });

  describe("Unauthenticated State", () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        user: null,
        token: null,
        login: jest.fn(),
        logout: jest.fn(),
        setUser: jest.fn(),
      });
    });

    it("should render layout with login and register links when not authenticated", () => {
      render(
        <Layout>
          <div>Test Content</div>
        </Layout>
      );

      // Check brand link
      expect(screen.getByText("Staffy")).toBeInTheDocument();
      expect(screen.getByText("Staffy").closest("a")).toHaveAttribute(
        "href",
        "/"
      );

      // Check navigation links for unauthenticated users
      expect(screen.getByText("Login")).toBeInTheDocument();
      expect(screen.getByText("Login").closest("a")).toHaveAttribute(
        "href",
        "/login"
      );

      expect(screen.getByText("Register")).toBeInTheDocument();
      expect(screen.getByText("Register").closest("a")).toHaveAttribute(
        "href",
        "/register"
      );

      // Check children are rendered
      expect(screen.getByText("Test Content")).toBeInTheDocument();

      // Should not show logout button or welcome message
      expect(screen.queryByText(/Selamat datang/)).not.toBeInTheDocument();
      expect(screen.queryByText("Logout")).not.toBeInTheDocument();
    });

    it("should have proper navbar structure for unauthenticated users", () => {
      render(
        <Layout>
          <div>Content</div>
        </Layout>
      );

      // Check navbar structure
      const navbar = document.querySelector(".navbar");
      expect(navbar).toBeInTheDocument();
      expect(navbar).toHaveClass(
        "navbar-expand-lg",
        "navbar-light",
        "bg-light",
        "mb-4",
        "border-bottom"
      );

      // Check navbar toggle
      const toggle = document.querySelector(".navbar-toggler");
      expect(toggle).toBeInTheDocument();
      expect(toggle).toHaveAttribute("aria-controls", "main-navbar");

      // Check navbar collapse
      const collapse = document.querySelector("#main-navbar");
      expect(collapse).toBeInTheDocument();
    });
  });

  describe("Authenticated State", () => {
    const mockLogout = jest.fn();

    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: true,
        user: { id: 1, name: "John Doe", email: "john@example.com" },
        token: "mock-token",
        login: jest.fn(),
        logout: mockLogout,
        setUser: jest.fn(),
      });
    });

    it("should render layout with user info and logout button when authenticated", () => {
      render(
        <Layout>
          <div>Test Content</div>
        </Layout>
      );

      // Check brand link
      expect(screen.getByText("Staffy")).toBeInTheDocument();

      // Check welcome message with user name
      expect(screen.getByText("Selamat datang, John Doe")).toBeInTheDocument();

      // Check logout button
      const logoutButton = screen.getByText("Logout");
      expect(logoutButton).toBeInTheDocument();
      expect(logoutButton).toHaveClass("btn", "btn-outline-danger", "btn-sm");

      // Should not show login/register links
      expect(screen.queryByText("Login")).not.toBeInTheDocument();
      expect(screen.queryByText("Register")).not.toBeInTheDocument();

      // Check children are rendered
      expect(screen.getByText("Test Content")).toBeInTheDocument();
    });

    it("should show user email when name is not available", () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: true,
        user: { id: 1, email: "john@example.com" },
        token: "mock-token",
        login: jest.fn(),
        logout: mockLogout,
        setUser: jest.fn(),
      });

      render(
        <Layout>
          <div>Content</div>
        </Layout>
      );

      expect(
        screen.getByText("Selamat datang, john@example.com")
      ).toBeInTheDocument();
    });

    it('should show "User" as fallback when no name or email', () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: true,
        user: { id: 1 },
        token: "mock-token",
        login: jest.fn(),
        logout: mockLogout,
        setUser: jest.fn(),
      });

      render(
        <Layout>
          <div>Content</div>
        </Layout>
      );

      expect(screen.getByText("Selamat datang, User")).toBeInTheDocument();
    });

    it("should handle logout when logout button is clicked", async () => {
      render(
        <Layout>
          <div>Content</div>
        </Layout>
      );

      const logoutButton = screen.getByText("Logout");
      fireEvent.click(logoutButton);

      // Should call logout function
      expect(mockLogout).toHaveBeenCalledTimes(1);

      // Should redirect to login page
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/login");
      });
    });
  });

  describe("Layout Structure", () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        user: null,
        token: null,
        login: jest.fn(),
        logout: jest.fn(),
        setUser: jest.fn(),
      });
    });

    it("should render main content area", () => {
      render(
        <Layout>
          <div data-testid="main-content">Main Content</div>
        </Layout>
      );

      const mainElement = document.querySelector("main");
      expect(mainElement).toBeInTheDocument();
      expect(screen.getByTestId("main-content")).toBeInTheDocument();
    });

    it("should have proper container structure", () => {
      render(
        <Layout>
          <div>Content</div>
        </Layout>
      );

      const container = document.querySelector(".container");
      expect(container).toBeInTheDocument();
    });

    it("should render children correctly", () => {
      const TestComponent = () => (
        <div data-testid="test-child">Child Component</div>
      );

      render(
        <Layout>
          <TestComponent />
        </Layout>
      );

      expect(screen.getByTestId("test-child")).toBeInTheDocument();
      expect(screen.getByText("Child Component")).toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        user: null,
        token: null,
        login: jest.fn(),
        logout: jest.fn(),
        setUser: jest.fn(),
      });
    });

    it("should have proper navigation structure", () => {
      render(
        <Layout>
          <div>Content</div>
        </Layout>
      );

      // Check navigation element
      const nav = document.querySelector("nav");
      expect(nav).toBeInTheDocument();

      // Check navbar toggle has proper aria-controls
      const toggle = document.querySelector('[aria-controls="main-navbar"]');
      expect(toggle).toBeInTheDocument();
    });

    it("should have proper link accessibility", () => {
      render(
        <Layout>
          <div>Content</div>
        </Layout>
      );

      // Check all links are accessible
      const links = screen.getAllByRole("link");
      expect(links.length).toBeGreaterThan(0);

      links.forEach((link) => {
        expect(link).toBeInTheDocument();
      });
    });

    it("should have proper button accessibility when authenticated", () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: true,
        user: { id: 1, name: "John Doe", email: "john@example.com" },
        token: "mock-token",
        login: jest.fn(),
        logout: jest.fn(),
        setUser: jest.fn(),
      });

      render(
        <Layout>
          <div>Content</div>
        </Layout>
      );

      const logoutButton = screen.getByRole("button", { name: "Logout" });
      expect(logoutButton).toBeInTheDocument();
      expect(logoutButton).toHaveAttribute("type", "button");
    });
  });

  describe("Responsive Behavior", () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        user: null,
        token: null,
        login: jest.fn(),
        logout: jest.fn(),
        setUser: jest.fn(),
      });
    });

    it("should have responsive navbar classes", () => {
      render(
        <Layout>
          <div>Content</div>
        </Layout>
      );

      const navbar = document.querySelector(".navbar");
      expect(navbar).toHaveClass("navbar-expand-lg");

      const toggle = document.querySelector(".navbar-toggler");
      expect(toggle).toBeInTheDocument();
    });

    it("should have proper collapse behavior", () => {
      render(
        <Layout>
          <div>Content</div>
        </Layout>
      );

      const collapse = document.querySelector(".navbar-collapse");
      expect(collapse).toBeInTheDocument();
      expect(collapse).toHaveClass("d-flex", "justify-content-end");
    });
  });

  describe("Edge Cases", () => {
    it("should handle null user gracefully", () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: true,
        user: null,
        token: "mock-token",
        login: jest.fn(),
        logout: jest.fn(),
        setUser: jest.fn(),
      });

      render(
        <Layout>
          <div>Content</div>
        </Layout>
      );

      expect(screen.getByText("Selamat datang, User")).toBeInTheDocument();
    });

    it("should handle empty children", () => {
      mockUseAuth.mockReturnValue({
        isAuthenticated: false,
        user: null,
        token: null,
        login: jest.fn(),
        logout: jest.fn(),
        setUser: jest.fn(),
      });

      render(<Layout>{null}</Layout>);

      expect(screen.getByText("Staffy")).toBeInTheDocument();
      const mainElement = document.querySelector("main");
      expect(mainElement).toBeInTheDocument();
    });
  });
});
