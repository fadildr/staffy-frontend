"use client"
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/employees");
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) {
    return null; // will redirect
  }

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={8} lg={7}>
          <Card className="shadow-sm">
            <Card.Body className="text-center py-5">
              <h1 className="mb-3">Manajemen Pegawai</h1>
              <p className="text-muted mb-4">
                Kelola data pegawai Anda dengan cepat dan mudah. Silakan login atau daftar untuk mulai menggunakan aplikasi.
              </p>
              <div className="d-flex justify-content-center gap-3">
                <Link href="/login" passHref legacyBehavior>
                  <Button as="a" variant="primary">Login</Button>
                </Link>
                <Link href="/register" passHref legacyBehavior>
                  <Button as="a" variant="outline-secondary">Register</Button>
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}