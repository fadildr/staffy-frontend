"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Container,
  Table,
  Spinner,
  Alert,
  Image,
  Modal,
  Form,
  InputGroup,
} from "react-bootstrap";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import dynamic from "next/dynamic";

const EmployeeFormModal = dynamic(
  () => import("@/components/EmployeeFormModal"),
  { ssr: false }
);

type Employee = {
  id: number | string;
  name: string;
  position: string;
  email: string;
  photo_path?: string | null;
};

export default function EmployeesPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState<Employee | null>(null);
  const [query, setQuery] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchEmployees = useCallback(async (signal?: AbortSignal) => {
    setError(null);
    try {
      const response = await api.get("/employees", { signal });

      const result = response.data.data;
      setEmployees(result);
    } catch (err: any) {
      if (err?.name === "CanceledError") return;
      const message =
        err?.response?.data?.message || err?.message || "Gagal memuat data";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    fetchEmployees(ctrl.signal);
    const onSaved = () => fetchEmployees(ctrl.signal);
    window.addEventListener("employee:saved", onSaved);
    return () => {
      ctrl.abort();
      window.removeEventListener("employee:saved", onSaved);
    };
  }, [isAuthenticated, router, fetchEmployees]);

  const openAdd = useCallback(() => {
    setSelected(null);
    setShowModal(true);
  }, []);

  const openEdit = useCallback((emp: Employee) => {
    setSelected(emp);
    setShowModal(true);
  }, []);

  const askDelete = useCallback((emp: Employee) => {
    setToDelete(emp);
    setConfirmOpen(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!toDelete) return;
    try {
      setDeleting(true);
      await api.delete(`/employees/${toDelete.id}`);
      setInfo(`Pegawai "${toDelete.name}" berhasil dihapus.`);
      setConfirmOpen(false);
      setToDelete(null);
      await fetchEmployees();
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || "Gagal menghapus";
      setError(message);
    } finally {
      setDeleting(false);
    }
  }, [toDelete, fetchEmployees]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const employeeList = employees || [];
    if (!q) return employeeList;
    return employeeList.filter((e) =>
      [e.name, e.position, e.email].some((v) =>
        (v || "").toLowerCase().includes(q)
      )
    );
  }, [employees, query]);

  const rows = useMemo(
    () =>
      (filtered || []).map((emp) => (
        <tr key={emp.id}>
          <td style={{ width: 64 }}>
            {emp.photo_path ? (
              <Image
                src={emp.photo_path}
                alt={emp.name}
                width={48}
                height={48}
                roundedCircle
                onError={(e: any) => {
                  e.currentTarget.src = `https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=96&q=80&auto=format&fit=crop`;
                }}
              />
            ) : (
              <Image
                src={`https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=96&q=80&auto=format&fit=crop`}
                alt={emp.name}
                width={48}
                height={48}
                roundedCircle
              />
            )}
          </td>
          <td>{emp.name}</td>
          <td>{emp.position}</td>
          <td>{emp.email}</td>
          <td className="text-nowrap">
            <Button
              size="sm"
              variant="outline-primary"
              className="me-2"
              onClick={() => openEdit(emp)}
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant="outline-danger"
              onClick={() => askDelete(emp)}
            >
              Hapus
            </Button>
          </td>
        </tr>
      )),
    [filtered, askDelete, openEdit]
  );

  return (
    <Container className="py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h3 className="mb-0">Daftar Pegawai</h3>
          <small className="text-muted">
            Kelola data pegawai perusahaan Anda
          </small>
        </div>
        <div className="d-flex gap-2">
          <Button variant="outline-secondary" onClick={() => fetchEmployees()}>
            Refresh
          </Button>
          <Button onClick={openAdd}>Tambah Pegawai</Button>
        </div>
      </div>

      <InputGroup className="mb-3">
        <InputGroup.Text>Cari</InputGroup.Text>
        <Form.Control
          placeholder="Nama, posisi, atau email..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </InputGroup>

      {loading && (
        <div className="d-flex align-items-center gap-2">
          <Spinner animation="border" size="sm" /> Memuat...
        </div>
      )}
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      {info && (
        <Alert variant="success" dismissible onClose={() => setInfo(null)}>
          {info}
        </Alert>
      )}

      {!loading && !error && (
        <>
          {filtered.length === 0 ? (
            <div className="text-center text-muted py-5 border rounded">
              <div className="mb-2">Belum ada data yang cocok.</div>
              <div>
                <Button variant="link" onClick={() => setQuery("")}>
                  Hapus filter
                </Button>
                <Button className="ms-2" onClick={openAdd}>
                  Tambah Pegawai
                </Button>
              </div>
            </div>
          ) : (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Foto</th>
                  <th>Nama</th>
                  <th>Posisi</th>
                  <th>Email</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>{rows}</tbody>
            </Table>
          )}
        </>
      )}

      <EmployeeFormModal
        show={showModal}
        onHide={() => setShowModal(false)}
        employeeData={selected || undefined}
      />

      {/* Modal Konfirmasi Hapus */}
      <Modal
        show={confirmOpen}
        onHide={() => !deleting && setConfirmOpen(false)}
        centered
      >
        <Modal.Header closeButton={!deleting}>
          <Modal.Title>Konfirmasi Hapus</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {toDelete ? (
            <>Apakah Anda yakin ingin menghapus pegawai "{toDelete.name}"?</>
          ) : (
            <>Tidak ada data yang dipilih.</>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setConfirmOpen(false)}
            disabled={deleting}
          >
            Batal
          </Button>
          <Button variant="danger" onClick={confirmDelete} disabled={deleting}>
            {deleting ? (
              <>
                <Spinner size="sm" className="me-2" /> Menghapus...
              </>
            ) : (
              "Hapus"
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
