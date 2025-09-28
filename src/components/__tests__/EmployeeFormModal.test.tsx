import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import EmployeeFormModal, { Employee } from "../EmployeeFormModal";
import api from "@/lib/api";

// Mock the API
jest.mock("@/lib/api");
const mockedApi = api as jest.Mocked<typeof api>;

// Mock URL.createObjectURL and URL.revokeObjectURL
global.URL.createObjectURL = jest.fn(() => "mocked-object-url");
global.URL.revokeObjectURL = jest.fn();

// Mock window.dispatchEvent
const mockDispatchEvent = jest.fn();
Object.defineProperty(window, "dispatchEvent", {
  value: mockDispatchEvent,
});

describe("EmployeeFormModal", () => {
  const defaultProps = {
    show: true,
    onHide: jest.fn(),
    employeeData: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockedApi.post.mockResolvedValue({ data: { success: true } });
    mockedApi.put.mockResolvedValue({ data: { success: true } });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("Modal Display", () => {
    it("should render modal when show is true", () => {
      render(<EmployeeFormModal {...defaultProps} />);

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByText("Tambah Pegawai")).toBeInTheDocument();
    });

    it("should not render modal when show is false", () => {
      render(<EmployeeFormModal {...defaultProps} show={false} />);

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it('should show "Edit Pegawai" title when editing', () => {
      const employeeData: Employee = {
        id: 1,
        name: "John Doe",
        position: "Developer",
        email: "john@example.com",
      };

      render(
        <EmployeeFormModal {...defaultProps} employeeData={employeeData} />
      );

      expect(screen.getByText("Edit Pegawai")).toBeInTheDocument();
    });

    it('should show "Tambah Pegawai" title when creating', () => {
      render(<EmployeeFormModal {...defaultProps} />);

      expect(screen.getByText("Tambah Pegawai")).toBeInTheDocument();
    });
  });

  describe("Form Fields", () => {
    it("should render all form fields", () => {
      render(<EmployeeFormModal {...defaultProps} />);

      expect(screen.getByLabelText("Nama")).toBeInTheDocument();
      expect(screen.getByLabelText("Posisi")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
      expect(
        screen.getByLabelText("Foto (JPG/JPEG, maks 300KB)")
      ).toBeInTheDocument();
    });

    it("should populate fields with employee data when editing", () => {
      const employeeData: Employee = {
        id: 1,
        name: "John Doe",
        position: "Developer",
        email: "john@example.com",
      };

      render(
        <EmployeeFormModal {...defaultProps} employeeData={employeeData} />
      );

      expect(screen.getByDisplayValue("John Doe")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Developer")).toBeInTheDocument();
      expect(screen.getByDisplayValue("john@example.com")).toBeInTheDocument();
    });

    it("should clear fields when modal is closed and reopened", async () => {
      const { rerender } = render(<EmployeeFormModal {...defaultProps} />);

      // Fill in some data
      await userEvent.type(screen.getByLabelText("Nama"), "Test Name");

      // Close modal
      rerender(<EmployeeFormModal {...defaultProps} show={false} />);

      // Reopen modal
      rerender(<EmployeeFormModal {...defaultProps} show={true} />);

      expect(screen.getByLabelText("Nama")).toHaveValue("");
    });
  });

  describe("Form Validation", () => {
    it("should require all fields to be filled", async () => {
      render(<EmployeeFormModal {...defaultProps} />);

      const submitButton = screen.getByRole("button", { name: /tambah/i });
      fireEvent.click(submitButton);

      // HTML5 validation should prevent submission
      expect(mockedApi.post).not.toHaveBeenCalled();
    });

    it("should validate email format", () => {
      render(<EmployeeFormModal {...defaultProps} />);

      const emailInput = screen.getByLabelText("Email");
      expect(emailInput).toHaveAttribute("type", "email");
      expect(emailInput).toHaveAttribute("required");
    });
  });

  describe("File Upload", () => {
    it("should accept JPG/JPEG files only", () => {
      render(<EmployeeFormModal {...defaultProps} />);

      const fileInput = screen.getByLabelText("Foto (JPG/JPEG, maks 300KB)");
      expect(fileInput).toHaveAttribute("accept", "image/jpeg,image/jpg");
    });

    it("should show error for invalid file type", async () => {
      render(<EmployeeFormModal {...defaultProps} />);

      const fileInput = screen.getByLabelText("Foto (JPG/JPEG, maks 300KB)");
      const invalidFile = new File(["content"], "test.png", {
        type: "image/png",
      });

      // Simulate file change event directly
      fireEvent.change(fileInput, { target: { files: [invalidFile] } });

      // Error should appear immediately after file selection
      expect(
        screen.getByText("File harus berformat JPG/JPEG")
      ).toBeInTheDocument();
    });

    it("should show error for file size exceeding 300KB", async () => {
      render(<EmployeeFormModal {...defaultProps} />);

      const fileInput = screen.getByLabelText("Foto (JPG/JPEG, maks 300KB)");
      // Create a file larger than 300KB
      const largeFile = new File([new ArrayBuffer(400 * 1024)], "large.jpg", {
        type: "image/jpeg",
      });

      fireEvent.change(fileInput, { target: { files: [largeFile] } });

      expect(
        screen.getByText("Ukuran file maksimal 300KB")
      ).toBeInTheDocument();
    });

    it("should accept valid JPG file", async () => {
      render(<EmployeeFormModal {...defaultProps} />);

      const fileInput = screen.getByLabelText("Foto (JPG/JPEG, maks 300KB)");
      const validFile = new File(["content"], "test.jpg", {
        type: "image/jpeg",
      });

      await userEvent.upload(fileInput, validFile);

      expect(
        screen.queryByText("File harus berformat JPG/JPEG")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText("Ukuran file maksimal 300KB")
      ).not.toBeInTheDocument();
    });

    it("should show preview when valid file is selected", async () => {
      render(<EmployeeFormModal {...defaultProps} />);

      const fileInput = screen.getByLabelText("Foto (JPG/JPEG, maks 300KB)");
      const validFile = new File(["content"], "test.jpg", {
        type: "image/jpeg",
      });

      fireEvent.change(fileInput, { target: { files: [validFile] } });

      expect(
        screen.getByText("Preview foto yang akan diupload")
      ).toBeInTheDocument();
      expect(
        screen.getByAltText("Preview foto yang akan diupload")
      ).toBeInTheDocument();
    });

    it("should clear file input when invalid file is selected", async () => {
      render(<EmployeeFormModal {...defaultProps} />);

      const fileInput = screen.getByLabelText(
        "Foto (JPG/JPEG, maks 300KB)"
      ) as HTMLInputElement;
      const invalidFile = new File(["content"], "test.png", {
        type: "image/png",
      });

      await userEvent.upload(fileInput, invalidFile);

      expect(fileInput.value).toBe("");
    });

    it("should revoke object URL on cleanup", async () => {
      const { unmount } = render(<EmployeeFormModal {...defaultProps} />);

      const fileInput = screen.getByLabelText("Foto (JPG/JPEG, maks 300KB)");
      const validFile = new File(["content"], "test.jpg", {
        type: "image/jpeg",
      });

      await userEvent.upload(fileInput, validFile);

      unmount();

      expect(global.URL.revokeObjectURL).toHaveBeenCalledWith(
        "mocked-object-url"
      );
    });
  });

  describe("Form Submission", () => {
    it("should submit form with valid data for new employee", async () => {
      render(<EmployeeFormModal {...defaultProps} />);

      await userEvent.type(screen.getByLabelText("Nama"), "John Doe");
      await userEvent.type(screen.getByLabelText("Posisi"), "Developer");
      await userEvent.type(screen.getByLabelText("Email"), "john@example.com");

      const submitButton = screen.getByRole("button", { name: /tambah/i });
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(mockedApi.post).toHaveBeenCalledWith(
          "/employees",
          expect.any(FormData)
        );
      });
    });

    it("should submit form with file upload", async () => {
      render(<EmployeeFormModal {...defaultProps} />);

      await userEvent.type(screen.getByLabelText("Nama"), "John Doe");
      await userEvent.type(screen.getByLabelText("Posisi"), "Developer");
      await userEvent.type(screen.getByLabelText("Email"), "john@example.com");

      const fileInput = screen.getByLabelText("Foto (JPG/JPEG, maks 300KB)");
      const validFile = new File(["content"], "test.jpg", {
        type: "image/jpeg",
      });
      await userEvent.upload(fileInput, validFile);

      const submitButton = screen.getByRole("button", { name: /tambah/i });
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(mockedApi.post).toHaveBeenCalledWith(
          "/employees",
          expect.any(FormData)
        );
      });
    });

    it("should update employee when editing", async () => {
      const employeeData: Employee = {
        id: 1,
        name: "John Doe",
        position: "Developer",
        email: "john@example.com",
      };

      render(
        <EmployeeFormModal {...defaultProps} employeeData={employeeData} />
      );

      await userEvent.clear(screen.getByLabelText("Nama"));
      await userEvent.type(screen.getByLabelText("Nama"), "Jane Doe");

      const submitButton = screen.getByRole("button", { name: /update/i });
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(mockedApi.put).toHaveBeenCalledWith(
          "/employees/1",
          expect.any(FormData)
        );
      });
    });

    it("should show loading state during submission", async () => {
      // Mock API to delay response
      mockedApi.post.mockImplementation(
        () => new Promise((resolve) => setTimeout(resolve, 100))
      );

      render(<EmployeeFormModal {...defaultProps} />);

      await userEvent.type(screen.getByLabelText("Nama"), "John Doe");
      await userEvent.type(screen.getByLabelText("Posisi"), "Developer");
      await userEvent.type(screen.getByLabelText("Email"), "john@example.com");

      const submitButton = screen.getByRole("button", { name: /tambah/i });
      await userEvent.click(submitButton);

      expect(screen.getByText("Menyimpan...")).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
      expect(screen.getByRole("button", { name: /batal/i })).toBeDisabled();
    });

    it("should dispatch custom event on successful submission", async () => {
      render(<EmployeeFormModal {...defaultProps} />);

      await userEvent.type(screen.getByLabelText("Nama"), "John Doe");
      await userEvent.type(screen.getByLabelText("Posisi"), "Developer");
      await userEvent.type(screen.getByLabelText("Email"), "john@example.com");

      const submitButton = screen.getByRole("button", { name: /tambah/i });
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(mockDispatchEvent).toHaveBeenCalledWith(
          expect.objectContaining({
            type: "employee:saved",
          })
        );
      });
    });

    it("should call onHide after successful submission", async () => {
      const onHide = jest.fn();
      render(<EmployeeFormModal {...defaultProps} onHide={onHide} />);

      await userEvent.type(screen.getByLabelText("Nama"), "John Doe");
      await userEvent.type(screen.getByLabelText("Posisi"), "Developer");
      await userEvent.type(screen.getByLabelText("Email"), "john@example.com");

      const submitButton = screen.getByRole("button", { name: /tambah/i });
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(onHide).toHaveBeenCalled();
      });
    });

    it("should handle API errors gracefully", async () => {
      const errorMessage = "Email already exists";
      mockedApi.post.mockRejectedValue({
        response: { data: { message: errorMessage } },
      });

      render(<EmployeeFormModal {...defaultProps} />);

      await userEvent.type(screen.getByLabelText("Nama"), "John Doe");
      await userEvent.type(screen.getByLabelText("Posisi"), "Developer");
      await userEvent.type(screen.getByLabelText("Email"), "john@example.com");

      const submitButton = screen.getByRole("button", { name: /tambah/i });
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
      });
    });

    it("should handle generic errors", async () => {
      mockedApi.post.mockRejectedValue(new Error("Network error"));

      render(<EmployeeFormModal {...defaultProps} />);

      await userEvent.type(screen.getByLabelText("Nama"), "John Doe");
      await userEvent.type(screen.getByLabelText("Posisi"), "Developer");
      await userEvent.type(screen.getByLabelText("Email"), "john@example.com");

      const submitButton = screen.getByRole("button", { name: /tambah/i });
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("Network error")).toBeInTheDocument();
      });
    });

    it("should show default error message when no specific error is provided", async () => {
      mockedApi.post.mockRejectedValue({});

      render(<EmployeeFormModal {...defaultProps} />);

      await userEvent.type(screen.getByLabelText("Nama"), "John Doe");
      await userEvent.type(screen.getByLabelText("Posisi"), "Developer");
      await userEvent.type(screen.getByLabelText("Email"), "john@example.com");

      const submitButton = screen.getByRole("button", { name: /tambah/i });
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("Gagal menyimpan data")).toBeInTheDocument();
      });
    });
  });

  describe("Modal Actions", () => {
    it("should call onHide when cancel button is clicked", async () => {
      const onHide = jest.fn();
      render(<EmployeeFormModal {...defaultProps} onHide={onHide} />);

      const cancelButton = screen.getByRole("button", { name: /batal/i });
      await userEvent.click(cancelButton);

      expect(onHide).toHaveBeenCalled();
    });

    it("should call onHide when close button is clicked", async () => {
      const onHide = jest.fn();
      render(<EmployeeFormModal {...defaultProps} onHide={onHide} />);

      const closeButton = screen.getByRole("button", { name: /close/i });
      await userEvent.click(closeButton);

      expect(onHide).toHaveBeenCalled();
    });
  });

  describe("Employee Photo Display", () => {
    it("should show current photo when editing employee with photo", () => {
      const employeeData: Employee = {
        id: 1,
        name: "John Doe",
        position: "Developer",
        email: "john@example.com",
        photo_path: "https://example.com/photo.jpg",
      };

      render(
        <EmployeeFormModal {...defaultProps} employeeData={employeeData} />
      );

      expect(screen.getByText("Foto saat ini")).toBeInTheDocument();
      expect(screen.getByAltText("John Doe")).toBeInTheDocument();
    });

    it("should handle photo load error with fallback", () => {
      const employeeData: Employee = {
        id: 1,
        name: "John Doe",
        position: "Developer",
        email: "john@example.com",
        photo_path: "https://example.com/broken-photo.jpg",
      };

      render(
        <EmployeeFormModal {...defaultProps} employeeData={employeeData} />
      );

      const image = screen.getByAltText("John Doe") as HTMLImageElement;

      // Simulate image error
      act(() => {
        fireEvent.error(image);
      });

      expect(image.src).toContain("images.unsplash.com");
    });

    it("should hide current photo when new photo is selected", async () => {
      const employeeData: Employee = {
        id: 1,
        name: "John Doe",
        position: "Developer",
        email: "john@example.com",
        photo_path: "https://example.com/photo.jpg",
      };

      render(
        <EmployeeFormModal {...defaultProps} employeeData={employeeData} />
      );

      expect(screen.getByText("Foto saat ini")).toBeInTheDocument();

      const fileInput = screen.getByLabelText("Foto (JPG/JPEG, maks 300KB)");
      const validFile = new File(["content"], "test.jpg", {
        type: "image/jpeg",
      });

      await userEvent.upload(fileInput, validFile);

      expect(screen.queryByText("Foto saat ini")).not.toBeInTheDocument();
      expect(
        screen.getByText("Preview foto yang akan diupload")
      ).toBeInTheDocument();
    });
  });

  describe("Component Lifecycle", () => {
    it("should reset form when employeeData changes", () => {
      const { rerender } = render(<EmployeeFormModal {...defaultProps} />);

      const employeeData: Employee = {
        id: 1,
        name: "John Doe",
        position: "Developer",
        email: "john@example.com",
      };

      rerender(
        <EmployeeFormModal {...defaultProps} employeeData={employeeData} />
      );

      expect(screen.getByDisplayValue("John Doe")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Developer")).toBeInTheDocument();
      expect(screen.getByDisplayValue("john@example.com")).toBeInTheDocument();
    });

    it("should reset form when show prop changes", async () => {
      const { rerender } = render(<EmployeeFormModal {...defaultProps} />);

      // Fill form
      await userEvent.type(screen.getByLabelText("Nama"), "Test Name");

      // Hide modal
      rerender(<EmployeeFormModal {...defaultProps} show={false} />);

      // Show modal again
      rerender(<EmployeeFormModal {...defaultProps} show={true} />);

      expect(screen.getByLabelText("Nama")).toHaveValue("");
    });
  });

  describe("Accessibility", () => {
    it("should have proper form labels", () => {
      render(<EmployeeFormModal {...defaultProps} />);

      expect(screen.getByLabelText("Nama")).toBeInTheDocument();
      expect(screen.getByLabelText("Posisi")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
      expect(
        screen.getByLabelText("Foto (JPG/JPEG, maks 300KB)")
      ).toBeInTheDocument();
    });

    it("should have proper accessibility attributes", () => {
      render(<EmployeeFormModal {...defaultProps} />);

      const modal = screen.getByRole("dialog");
      // React Bootstrap Modal doesn't automatically add aria-labelledby
      // but it should be visible and accessible
      expect(modal).toBeInTheDocument();

      // Check form inputs have proper labels
      expect(screen.getByLabelText("Nama")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
      expect(screen.getByLabelText("Posisi")).toBeInTheDocument();
      expect(
        screen.getByLabelText("Foto (JPG/JPEG, maks 300KB)")
      ).toBeInTheDocument();
    });

    it("should have proper button roles", () => {
      render(<EmployeeFormModal {...defaultProps} />);

      expect(
        screen.getByRole("button", { name: /batal/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /tambah/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /close/i })
      ).toBeInTheDocument();
    });

    it("should have proper form structure", () => {
      render(<EmployeeFormModal {...defaultProps} />);

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      // Form element doesn't have implicit role, so we check by tag
      expect(document.querySelector("form")).toBeInTheDocument();
    });
  });
});
