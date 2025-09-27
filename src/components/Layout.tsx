"use client";
import React, { useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar, Container, Nav, Button } from "react-bootstrap";
import { useAuth } from "@/context/AuthContext";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = useCallback(() => {
    logout();
    router.push("/login");
  }, [logout, router]);

  return (
    <>
      <Navbar bg="light" expand="lg" className="mb-4 border-bottom">
        <Container>
          <Link href="/" className="navbar-brand">
            Staffy
          </Link>
          <Navbar.Toggle aria-controls="main-navbar" />
          <Navbar.Collapse
            id="main-navbar"
            className="d-flex justify-content-end"
          >
            <Nav>
              {isAuthenticated ? (
                <div className="d-flex align-items-center gap-3">
                  <span className="navbar-text">
                    Selamat datang, {user?.name ?? user?.email ?? "User"}
                  </span>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={handleLogout}
                  >
                    Logout
                  </Button>
                </div>
              ) : (
                <>
                  <Link className="nav-link" href="/login">
                    Login
                  </Link>
                  <Link className="nav-link" href="/register">
                    Register
                  </Link>
                </>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      <main>{children}</main>
    </>
  );
}
