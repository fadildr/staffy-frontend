"use client";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { Modal, Button, Form, Spinner, Alert, Image } from "react-bootstrap";
import api from "@/lib/api";

export type Employee = {
  id?: number | string;
  name: string;
  position: string;
  email: string;
  photo_path?: string | null;
};

type Props = {
  show: boolean;
  onHide: () => void;
  employeeData?: Employee | null;
};

export default React.memo(function EmployeeFormModal({
  show,
  onHide,
  employeeData,
}: Props) {
  const [name, setName] = useState(employeeData?.name || "");
  const [position, setPosition] = useState(employeeData?.position || "");
  const [email, setEmail] = useState(employeeData?.email || "");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    setName(employeeData?.name || "");
    setPosition(employeeData?.position || "");
    setEmail(employeeData?.email || "");
    setFile(null);
    setPreviewUrl(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [employeeData, show]);

  // Cleanup preview URL when component unmounts or file changes
  React.useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const isEdit = useMemo(() => Boolean(employeeData?.id), [employeeData]);

  const validateFile = useCallback((f: File) => {
    const validTypes = ["image/jpeg", "image/jpg"]; // allow jpg/jpeg
    const maxSize = 300 * 1024; // 300KB
    if (!validTypes.includes(f.type)) {
      return "File harus berformat JPG/JPEG";
    }
    if (f.size > maxSize) {
      return "Ukuran file maksimal 300KB";
    }
    return null;
  }, []);

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) {
        setFile(null);
        setPreviewUrl(null);
        return;
      }
      const validationMessage = validateFile(f);
      if (validationMessage) {
        setError(validationMessage);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setFile(null);
        setPreviewUrl(null);
      } else {
        setError(null);
        setFile(f);
        // Create preview URL for the selected file
        const url = URL.createObjectURL(f);
        setPreviewUrl(url);
      }
    },
    [validateFile]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      setError(null);
      try {
        const form = new FormData();
        form.append("name", name);
        form.append("position", position);
        form.append("email", email);
        if (file) form.append("photo", file);

        if (isEdit && employeeData?.id != null) {
          await api.put(`/employees/${employeeData.id}`, form);
        } else {
          await api.post("/employees", form);
        }

        // Notify parent via DOM event without adding extra props
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("employee:saved"));
        }
        onHide();
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Gagal menyimpan data";
        setError(message);
      } finally {
        setSubmitting(false);
      }
    },
    [name, position, email, file, isEdit, employeeData, onHide]
  );

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit} encType="multipart/form-data">
        <Modal.Header closeButton>
          <Modal.Title>
            {isEdit ? "Edit Pegawai" : "Tambah Pegawai"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && (
            <Alert variant="danger" className="mb-3">
              {error}
            </Alert>
          )}
          <Form.Group className="mb-3" controlId="empName">
            <Form.Label>Nama</Form.Label>
            <Form.Control
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama pegawai"
              required
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="empPosition">
            <Form.Label>Posisi</Form.Label>
            <Form.Control
              type="text"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="Posisi/Jabatan"
              required
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="empEmail">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@contoh.com"
              required
            />
          </Form.Group>

          <Form.Group className="mb-2" controlId="empPhoto">
            <Form.Label>Foto (JPG/JPEG, maks 300KB)</Form.Label>
            <Form.Control
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg"
              onChange={onFileChange}
            />
          </Form.Group>

          {previewUrl && (
            <div className="mt-2 d-flex align-items-center gap-3">
              <Image
                src={previewUrl}
                alt="Preview foto yang akan diupload"
                width={64}
                height={64}
                rounded
              />
              <small className="text-muted">
                Preview foto yang akan diupload
              </small>
            </div>
          )}

          {employeeData?.photo_path && !previewUrl && (
            <div className="mt-2 d-flex align-items-center gap-3">
              <Image
                src={employeeData.photo_path}
                alt={employeeData.name}
                width={64}
                height={64}
                rounded
                onError={(e: any) => {
                  e.currentTarget.src = `https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=128&q=80&auto=format&fit=crop`;
                }}
              />
              <small className="text-muted">Foto saat ini</small>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />{" "}
                Menyimpan...
              </>
            ) : isEdit ? (
              "Update"
            ) : (
              "Tambah"
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
});
