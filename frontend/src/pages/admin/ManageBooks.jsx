import { useCallback, useEffect, useMemo, useState } from "react";

import bgImage from "../../assets/bg-images.png";

import { Button, Drawer, message, Popconfirm, notification } from "antd";

import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  BookOpen,
  Library,
  Layers,
  PackageCheck,
  RefreshCw,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import api from "../../services/api";

const initialForm = {
  title: "",
  author: "",
  isbn: "",
  category: "",
  publisher: "",
  publicationYear: "",
  totalCopies: "1",
  shelfNumber: "",
  coverImage: "",
};

const fields = [
  {
    name: "title",
    label: "Book Title",
    required: true,
    placeholder: "Enter book title",
  },
  {
    name: "author",
    label: "Author",
    required: true,
    placeholder: "Enter author name",
  },
  { name: "isbn", label: "ISBN", placeholder: "Enter ISBN" },
  {
    name: "category",
    label: "Category",
    required: true,
    placeholder: "e.g. Programming",
  },
  { name: "publisher", label: "Publisher", placeholder: "Enter publisher" },
  {
    name: "publicationYear",
    label: "Publication Year",
    type: "number",
    placeholder: "e.g. 2025",
  },
  {
    name: "totalCopies",
    label: "Total Copies",
    type: "number",
    required: true,
    placeholder: "Enter copies",
  },
  { name: "shelfNumber", label: "Shelf Number", placeholder: "e.g. A-101" },
];

const StatCard = ({ title, value, icon: Icon, description }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-bold text-black">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-slate-900">{value}</h3>
        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>

      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
        <Icon size={23} />
      </div>
    </div>
  </div>
);

const ManageBooks = () => {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [imageError, setImageError] = useState(false);

  // Fetch books from backend
  const fetchBooks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/books", {
        params: {
          search: search.trim() || undefined,
          limit: 50,
        },
      });

      setBooks(Array.isArray(response.data.books) ? response.data.books : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load books. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  // Statistics for currently loaded results
  const stats = useMemo(() => {
    const totalTitles = books.length;

    const totalCopies = books.reduce(
      (sum, book) => sum + Number(book.totalCopies || 0),
      0,
    );

    const availableCopies = books.reduce(
      (sum, book) => sum + Number(book.availableCopies || 0),
      0,
    );

    const categories = new Set(
      books.map((book) => book.category).filter(Boolean),
    ).size;

    return {
      totalTitles,
      totalCopies,
      availableCopies,
      categories,
    };
  }, [books]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "coverImage") {
      setImageError(false);
    }
  };

  // Upload image from computer
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));

    // Clear URL when local image is selected
    setForm((prev) => ({
      ...prev,
      coverImage: "",
    }));

    setImageError(false);
    setError("");
  };

  // Enter image URL
  const handleImageUrlChange = (e) => {
    const value = e.target.value;

    setForm((prev) => ({
      ...prev,
      coverImage: value,
    }));

    setCoverFile(null);
    setCoverPreview(value);
    setImageError(false);
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setImageError(false);
    setShowForm(true);
  };

  const handleEdit = (book) => {
    setEditingId(book._id);

    setForm({
      title: book.title || "",
      author: book.author || "",
      isbn: book.isbn || "",
      category: book.category || "",
      publisher: book.publisher || "",
      publicationYear: book.publicationYear ?? "",
      totalCopies: String(book.totalCopies ?? 1),
      shelfNumber: book.shelfNumber || "",
      coverImage: book.coverImage || "",
    });

    setError("");
    setImageError(false);
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setImageError(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const copies = Number(form.totalCopies);
    const year = form.publicationYear
      ? Number(form.publicationYear)
      : undefined;

    if (!Number.isInteger(copies) || copies < 1) {
      setError("Total copies must be a positive whole number.");
      return;
    }

    if (
      year !== undefined &&
      (!Number.isInteger(year) ||
        year < 1000 ||
        year > new Date().getFullYear())
    ) {
      setError("Please enter a valid publication year.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      author: form.author.trim(),
      isbn: form.isbn.trim(),
      category: form.category.trim(),
      publisher: form.publisher.trim(),
      publicationYear: year,
      totalCopies: copies,
      shelfNumber: form.shelfNumber.trim(),
      coverImage: form.coverImage.trim(),
    };

    try {
      setSaving(true);

      // Step 1: Upload local image if selected
      if (coverFile) {
        const imageData = new FormData();

        imageData.append("coverImage", coverFile);

        const uploadResponse = await api.post("/books/upload-cover", imageData);

        payload.coverImage = uploadResponse.data.imageUrl;
      }

      // Step 2: Save or update book
      if (editingId) {
        await api.put(`/books/${editingId}`, payload);

        message.success("Book updated successfully!");
      } else {
        await api.post("/books", payload);

        message.success("New book added successfully!");
      }

      // Step 3: Reset form
      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);
      setCoverFile(null);
      setCoverPreview("");

      // Step 4: Refresh inventory
      await fetchBooks();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save book. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Book
  const handleDeleteBook = async (id) => {
    try {
      await api.delete(`/books/${id}`);

      setBooks((prevBooks) => prevBooks.filter((book) => book._id !== id));

      notification.success({
        message: "Book Deleted Successfully!",
        description: "The book has been successfully removed from the library.",
        placement: "top",
        duration: 3,
      });
    } catch (error) {
      notification.error({
        message: "Delete Failed",
        description:
          error.response?.data?.message || "Unable to delete the book.",
        placement: "top",
        duration: 3,
      });
    }
  };
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");

  return (
    <div className="min-h-full space-y-7">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <Library size={21} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Manage Books
              </h1>
            </div>
          </div>
        </div>

        {/* antd button add new book */}
        <Button type="primary" onClick={openAddForm} className="items-center">
          Add New Book
        </Button>
      </div>

      {/* Alerts */}
      {error && !showForm && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={19} />
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            className="ml-auto"
            aria-label="Dismiss error"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={19} />
          <span>{success}</span>
          <button
            onClick={() => setSuccess("")}
            className="ml-auto"
            aria-label="Dismiss success"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Book Titles"
          value={stats.totalTitles}
          icon={BookOpen}
        />

        <StatCard
          title="Total Copies"
          value={stats.totalCopies}
          icon={Layers}
        />

        <StatCard
          title="Available Copies"
          value={stats.availableCopies}
          icon={PackageCheck}
        />

        <StatCard title="Categories" value={stats.categories} icon={Library} />
      </div>

      {/* Add / Edit form */}
      {showForm && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* HEADER */}
          <div className="flex items-center justify-between border-b border-blue-100 bg-blue-500 px-5 py-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? "Update Book Details" : "Add New Book"}
              </h2>
            </div>

            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="rounded-lg p-2 text-red-500 transition bg-white-500 hover:bg-red-200 hover:text-red-900"
              aria-label="Close form"
            >
              <X size={21} />
            </button>
          </div>

          {/* Add / Edit form */}
          {/* Add / Edit Drawer */}
          <Drawer
            placement="right"
            width={900}
            open={showForm}
            onClose={closeForm}
            closable={false}
            destroyOnClose={false}
            styles={{
              body: {
                padding: 24,
                height: "100%",
                overflow: "hidden",
              },
            }}
          >
            <div className="flex h-full flex-col">
              {/* HEADER */}
              <div className="mb-6 flex shrink-0 items-center justify-between border-b border-purple-200 pb-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100">
                    <BookOpen size={28} className="text-black-600" />
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                      {editingId ? "Update Book Details" : "Add New Book"}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-lg p-2 text-black-500 transition hover:bg-red-500 hover:text-slate-900"
                >
                  <X size={24} />
                </button>
              </div>

              {/* FORM */}
              <form
                onSubmit={handleSubmit}
                className="flex min-h-0 flex-1 flex-col"
              >
                {/* FORM CONTENT */}
                <div className="flex-1 overflow-y-auto pb-6">
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
                    {/* LEFT SIDE */}
                    <div className="space-y-5">
                      {/* SECTION HEADER */}
                      <div className="flex items-center gap-3 rounded-xl border border-purple-100 bg-blue-500 px-4 py-3">
                        <BookOpen size={19} className="text-white" />

                        <h3 className="text-sm font-bold text-white">
                          Book Details
                        </h3>
                      </div>

                      {/* INPUT FIELDS */}
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {fields.map((field) => (
                          <div key={field.name}>
                            <label
                              htmlFor={field.name}
                              className="mb-2 block text-sm font-bold text-black-700"
                            >
                              {field.label}

                              {field.required && (
                                <span className="ml-1 text-rose-500">*</span>
                              )}
                            </label>

                            <input
                              id={field.name}
                              name={field.name}
                              type={field.type || "text"}
                              min={
                                field.name === "totalCopies"
                                  ? 1
                                  : field.name === "publicationYear"
                                    ? 1000
                                    : undefined
                              }
                              max={
                                field.name === "publicationYear"
                                  ? new Date().getFullYear()
                                  : undefined
                              }
                              step="1"
                              required={Boolean(field.required)}
                              placeholder={field.placeholder}
                              value={form[field.name]}
                              onChange={handleChange}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-purple-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                            />
                          </div>
                        ))}
                      </div>

                      {/* IMAGE URL */}
                      <div>
                        <label
                          className="mb-2 block text-sm font-bold text-black-700"
                          htmlFor="coverImage"
                        >
                          Enter Image URL
                        </label>

                        <input
                          id="coverImage"
                          type="url"
                          name="coverImage"
                          value={form.coverImage}
                          onChange={handleImageUrlChange}
                          placeholder="https://example.com/book.jpg"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-purple-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                        />
                      </div>
                    </div>

                    {/* RIGHT SIDE - COVER */}
                    <div className="border-t border-slate-200 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                      {/* COVER SECTION HEADER */}
                      <div className="mb-5 flex items-center gap-3 rounded-xl border border-purple-100 bg-blue-500 px-4 py-3">
                        <ImageIcon size={19} className="text-white" />

                        <h3 className="text-sm font-bold text-white">
                          Book Cover
                        </h3>
                      </div>

                      {/* UPLOAD AREA */}
                      <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-purple-400 hover:bg-purple-50">
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
                          <ImageIcon size={25} className="text-purple-600" />
                        </div>

                        <span className="text-sm font-semibold text-slate-700">
                          Choose File
                        </span>

                        <span className="mt-2 text-xs text-slate-500">
                          JPG, PNG or WEBP (Max 5MB)
                        </span>

                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>

                      {/* PREVIEW */}
                      <div className="mt-5">
                        <p className="mb-3 text-sm font-semibold text-slate-700">
                          Cover Preview
                        </p>

                        <div className="flex min-h-[250px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
                          {(coverPreview || form.coverImage) && !imageError ? (
                            <img
                              src={coverPreview || form.coverImage}
                              alt="Book cover preview"
                              onError={() => setImageError(true)}
                              className="h-56 w-40 rounded-lg object-cover shadow-md"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-slate-400">
                              <ImageIcon size={40} />

                              <p className="mt-3 text-sm">No cover selected</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ERROR */}
                  {error && (
                    <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                      {error}
                    </div>
                  )}
                </div>

                {/* FIXED FOOTER */}
                <div className="mt-auto flex shrink-0 justify-end gap-3 border-t border-purple-200 pt-5">
                  {/* CANCEL */}
                  <button
                    type="button"
                    onClick={closeForm}
                    disabled={saving}
                    className="rounded-xl border border-slate-200 bg-red-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Cancel
                  </button>

                  {/* SAVE */}
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={17} />
                        {editingId ? "Update Book" : "Save Book"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </Drawer>
        </div>
      )}

      {/* Inventory */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Inventory heading */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-black">Book Inventory</h2>

            {/* <p className="mt-1 text-sm text-slate-500">
              {loading
                ? "Loading inventory..."
                : `${books.length} books displayed`}
            </p> */}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="group relative w-full sm:w-64">
              <Search
                size={18}
                className="absolute left-5 top-1/2 -translate-y-1/2 text-blue-500"
              />

              <input
                type="search"
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-blue-500 py-2.5 pl-12 pr-4 text-sm text-white placeholder:text-blue-400 outline-none transition-all duration-200 hover:text-blue-400 hover:border-blue-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs font-bold uppercase tracking-wider text-black">
                <th className="px-6 py-4">Book Details</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Total Copies</th>
                <th className="px-5 py-4">Available</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <Loader2
                      size={30}
                      className="mx-auto animate-spin text-violet-600"
                    />

                    <p className="mt-3 text-sm text-slate-500">
                      Loading books...
                    </p>
                  </td>
                </tr>
              ) : books.length > 0 ? (
                books.map((book) => (
                  <tr
                    key={book._id}
                    className="transition hover:bg-violet-50/40"
                  >
                    {/* Book */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-14 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                          {book.coverImage ? (
                            <img
                              src={book.coverImage}
                              alt={book.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <BookOpen size={23} className="text-violet-400" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[220px] truncate text-sm font-bold !text-black">
                            {book.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            By {book.author}
                          </p>

                          {book.isbn && (
                            <p className="mt-1 text-xs text-slate-400">
                              ISBN: {book.isbn}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-500 px-3 py-1.5 text-xs font-semibold text-white">
                        {book.category}
                      </span>
                    </td>

                    {/* Total */}
                    <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                      {book.totalCopies}
                    </td>

                    {/* Available */}
                    <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                      {book.availableCopies}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      {Number(book.availableCopies) > 0 ? (
                        <span className="inline-flex items-center justify-center rounded-full bg-green-500 px-3 py-2 text-xs font-semibold text-white">
                          Available
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center rounded-full bg-red-500 px-3 py-2 text-xs font-semibold text-white">
                          Out of Stock
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="primary"
                          variant="solid"
                          color="primary"
                          icon={<Pencil size={14} />}
                          size="middle"
                          onClick={() => handleEdit(book)}
                          title="Edit book"
                          style={{
                            backgroundColor: "#1677FF",
                            borderColor: "#1677FF",
                            color: "#FFFFFF",
                            borderRadius: "8px",
                            fontWeight: 500,
                            boxShadow: "none",
                          }}
                        >
                          Edit
                        </Button>

                        <Popconfirm
                          title="Delete this book?"
                          description="Are you sure you want to delete this book?"
                          okText="Yes, Delete"
                          cancelText="Cancel"
                          okButtonProps={{ danger: true }}
                          onConfirm={() => handleDeleteBook(book._id)}
                        >
                          <Button danger>Delete</Button>
                        </Popconfirm>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <BookOpen size={30} />
                    </div>

                    <h3 className="mt-4 text-base font-bold text-slate-700">
                      No books found
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      {search
                        ? "Try searching with another title or author."
                        : "Start building your library by adding your first book."}
                    </p>

                    {!search && (
                      <button
                        type="button"
                        onClick={openAddForm}
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
                      >
                        <Plus size={17} />
                        Add Your First Book
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageBooks;
