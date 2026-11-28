import { useEffect, useMemo, useState } from "react";
import { Users, X, UserCheck, UserX, Search, Mail, Plus } from "lucide-react";

import { Select, Pagination, Button, Modal, Form, Input, message } from "antd";
import { FilterOutlined, DownOutlined } from "@ant-design/icons";

import api from "../../services/api";
import studentBanner from "../../assets/reques-banner.png";

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const pageSize = 5;

  // =========================
  // FETCH STUDENTS
  // =========================
  const fetchStudents = async () => {
    try {
      const response = await api.get("/students");
      setStudents(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load students");
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // =========================
  // ADD STUDENT
  // =========================
  const handleAddStudent = async (values) => {
    try {
      const studentData = {
        name: values.name,
        email: values.email,
        studentId: values.studentId,
        phone: values.mobile || "",
        institutionType: values.institutionType,
        status: values.status,
        password: values.password,

        // School fields
        className: values.className || "",
        section: values.section || "",

        // College fields
        course: values.course || "",
        department: values.department || "",
        semester: values.semester || "",
      };

      const response = await api.post("/students", studentData);

      message.success(response.data.message || "Student added successfully!");

      form.resetFields();
      setModalOpen(false);

      fetchStudents();
    } catch (error) {
      console.error("Add student error:", error);

      message.error(error.response?.data?.message || "Unable to add student");
    }
  };

  // =========================
  // CHANGE STUDENT STATUS
  // =========================
  const changeStatus = async (student) => {
    const status = student.status === "active" ? "inactive" : "active";

    try {
      await api.patch(`/students/${student._id}/status`, {
        status,
      });

      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update student");
    }
  };

  // =========================
  // DEPARTMENT OPTIONS
  // =========================
  const departmentOptions = useMemo(() => {
    const departments = [
      ...new Set(students.map((student) => student.department).filter(Boolean)),
    ];

    return [
      { value: "all", label: "All Departments" },
      ...departments.map((item) => ({
        value: item,
        label: item,
      })),
    ];
  }, [students]);

  // =========================
  // FILTER STUDENTS
  // =========================
  const filteredStudents = students.filter((student) => {
    const matchesSearch = [student.name, student.email, student.studentId].some(
      (value) => value?.toLowerCase().includes(search.toLowerCase()),
    );

    const matchesDepartment =
      department === "all" || student.department === department;

    const matchesStatus =
      statusFilter === "all" || student.status === statusFilter;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  // =========================
  // PAGINATION
  // =========================
  const startIndex = (currentPage - 1) * pageSize;

  const paginatedStudents = filteredStudents.slice(
    startIndex,
    startIndex + pageSize,
  );

  // =========================
  // AVATAR COLORS
  // =========================
  const avatarColors = [
    "bg-blue-100 text-blue-700",
    "bg-violet-100 text-violet-700",
    "bg-emerald-100 text-emerald-700",
    "bg-orange-100 text-orange-700",
    "bg-pink-100 text-pink-700",
  ];

  return (
    <div className="space-y-6">
      {/* =========================
          BANNER
      ========================= */}
      <div
        className="relative overflow-hidden rounded-2xl border border-blue-100 bg-cover bg-center"
        style={{
          backgroundImage: `url(${studentBanner})`,
        }}
      >
        <div className="flex min-h-[140px] items-center px-7 py-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 text-blue-600 shadow-sm">
              <Users size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Students Management
              </h1>
            </div>
          </div>
        </div>
      </div>

      {/* =========================
          ERROR
      ========================= */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* =========================
          MAIN TABLE CONTAINER
      ========================= */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* FILTER BAR */}
        <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 p-5">
          {/* SEARCH */}
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search by name, email.."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="h-11 rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* DEPARTMENT DROPDOWN */}
          <Select
            value={department}
            onChange={(value) => {
              setDepartment(value);
              setCurrentPage(1);
            }}
            options={departmentOptions}
            suffixIcon={<DownOutlined />}
            prefix={<FilterOutlined />}
            className="min-w-[190px]"
            size="large"
          />

          {/* STATUS DROPDOWN */}
          <Select
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value);
              setCurrentPage(1);
            }}
            suffixIcon={<DownOutlined />}
            className="min-w-[160px]"
            size="large"
            options={[
              { value: "all", label: "All Status" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
          />

          {/* ADD STUDENT BUTTON + STUDENT COUNT */}
          <div className="ml-auto flex items-center gap-3">
            {/* ADD STUDENT BUTTON */}
            <Button
              type="primary"
              icon={<Plus size={17} />}
              size="large"
              className="!h-11 !rounded-xl !bg-blue-600 !font-semibold !shadow-sm hover:!bg-blue-700"
              onClick={() => setModalOpen(true)}
              // Open Add Student form here
            >
              Add Student
            </Button>

            {/* STUDENT COUNT */}
            <div className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">
              <Users size={17} />
              {filteredStudents.length} Students
            </div>
          </div>
        </div>

        {/* =========================
            TABLE
        ========================= */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px]">
            {/* TABLE HEADER */}
            <thead>
              <tr className="bg-blue-600 text-left text-xs font-semibold uppercase tracking-wide text-white">
                <th className="px-5 py-4">#</th>
                <th className="px-5 py-4">Student</th>
                <th className="px-5 py-4">Student ID</th>
                <th className="px-5 py-4">Email</th>
                <th className="px-5 py-4">Department</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            {/* TABLE BODY */}
            <tbody>
              {paginatedStudents.map((student, index) => (
                <tr
                  key={student._id}
                  className="border-b border-slate-100 transition hover:bg-blue-50/40"
                >
                  {/* NUMBER */}
                  <td className="px-5 py-4 text-sm font-medium text-slate-500">
                    {startIndex + index + 1}
                  </td>

                  {/* STUDENT */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          avatarColors[
                            (startIndex + index) % avatarColors.length
                          ]
                        }`}
                      >
                        {student.name?.charAt(0)?.toUpperCase() || "S"}
                      </div>

                      <span className="font-semibold text-slate-800">
                        {student.name || "Unknown"}
                      </span>
                    </div>
                  </td>

                  {/* STUDENT ID */}
                  <td className="px-5 py-4 text-sm text-slate-700">
                    {student.studentId || "-"}
                  </td>

                  {/* EMAIL */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Mail size={15} className="shrink-0 text-slate-400" />
                      {student.email}
                    </div>
                  </td>

                  {/* DEPARTMENT AND SECTION */}
                  <td className="px-5 py-4 text-sm text-slate-700">
                    {student.institutionType === "school" ? (
                      <div>
                        <p className="font-medium">
                          Class {student.className || "-"}
                        </p>
                        <p className="text-xs text-slate-500">
                          Section {student.section || "-"}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="font-medium">
                          {student.department || "-"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {student.course || "-"} | Semester{" "}
                          {student.semester || "-"}
                        </p>
                      </div>
                    )}
                  </td>

                  {/* STATUS */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        student.status === "active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          student.status === "active"
                            ? "bg-emerald-500"
                            : "bg-red-500"
                        }`}
                      />

                      {student.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </td>

                  {/* ACTION */}
                  <td className="px-5 py-4">
                    <button
                      onClick={() => changeStatus(student)}
                      className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                        student.status === "active"
                          ? "border-red-300 bg-white text-red-600 hover:bg-red-50"
                          : "border-emerald-300 bg-white text-emerald-600 hover:bg-emerald-50"
                      }`}
                    >
                      {student.status === "active" ? (
                        <>
                          <UserX size={15} />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <UserCheck size={15} />
                          Activate
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}

              {/* EMPTY STATE */}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-14 text-center">
                    <Users size={40} className="mx-auto text-slate-300" />

                    <p className="mt-3 font-semibold text-slate-600">
                      No students found
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Try adjusting your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* =========================
            FOOTER / PAGINATION
        ========================= */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-5 py-4">
          <p className="text-sm text-slate-500">
            Showing {filteredStudents.length === 0 ? 0 : startIndex + 1} to{" "}
            {Math.min(startIndex + pageSize, filteredStudents.length)} of{" "}
            {filteredStudents.length} students
          </p>

          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredStudents.length}
            onChange={(page) => setCurrentPage(page)}
            showSizeChanger={false}
            size="small"
          />

          {/* ========================= */}
          {/* ADD STUDENT MODAL */}

          <Modal
            open={modalOpen}
            onCancel={() => {
              form.resetFields();
              setModalOpen(false);
            }}
            width={650}
            centered
            destroyOnHidden
            footer={null}
            closable={true}
            className="add-student-modal"
            closeIcon={<X size={22} strokeWidth={3} className="text-black" />}
          >
            {/* HEADER */}
            <div className="mb-6 rounded-xl bg-gradient-to-r from-blue-600 to-blue-400 p-5">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/90 p-4">
                  <Users size={30} className="text-black" />
                </div>

                <h2 className="text-2xl font-bold text-white">Add Student</h2>
              </div>
            </div>

            {/* FORM */}
            <Form form={form} layout="vertical" onFinish={handleAddStudent}>
              <div className="grid grid-cols-1 gap-x-5 md:grid-cols-2">
                {/* FULL NAME */}
                <Form.Item
                  label="Full Name"
                  name="name"
                  rules={[
                    {
                      required: true,
                      message: "Please enter full name",
                    },
                  ]}
                >
                  <Input size="large" placeholder="Enter full name" />
                </Form.Item>

                {/* EMAIL */}
                <Form.Item
                  label="Email"
                  name="email"
                  rules={[
                    {
                      required: true,
                      message: "Please enter email",
                    },
                    {
                      type: "email",
                      message: "Enter valid email",
                    },
                  ]}
                >
                  <Input size="large" placeholder="Enter email address" />
                </Form.Item>

                {/* STUDENT ID */}
                <Form.Item
                  label="Student ID"
                  name="studentId"
                  rules={[
                    {
                      required: true,
                      message: "Please enter student ID",
                    },
                  ]}
                >
                  <Input size="large" placeholder="e.g. STU004" />
                </Form.Item>

                {/* MOBILE */}
                <Form.Item label="Mobile Number" name="mobile">
                  <Input size="large" placeholder="Enter mobile number" />
                </Form.Item>

                {/* INSTITUTION TYPE */}
                <Form.Item
                  label="Institution Type"
                  name="institutionType"
                  rules={[
                    {
                      required: true,
                      message: "Please select institution type",
                    },
                  ]}
                >
                  <Select
                    size="large"
                    placeholder="Choose School or College"
                    options={[
                      {
                        value: "school",
                        label: "School",
                      },
                      {
                        value: "college",
                        label: "College",
                      },
                    ]}
                  />
                </Form.Item>

                {/* ========================= */}
                {/* SCHOOL FIELDS */}
                {/* ========================= */}

                <Form.Item
                  noStyle
                  shouldUpdate={(prev, current) =>
                    prev.institutionType !== current.institutionType
                  }
                >
                  {({ getFieldValue }) =>
                    getFieldValue("institutionType") === "school" && (
                      <>
                        <Form.Item
                          label="Class"
                          name="className"
                          rules={[
                            {
                              required: true,
                              message: "Please enter class",
                            },
                          ]}
                        >
                          <Input
                            size="large"
                            placeholder="Enter class (e.g. 10)"
                          />
                        </Form.Item>

                        <Form.Item
                          label="Section"
                          name="section"
                          rules={[
                            {
                              required: true,
                              message: "Please enter section",
                            },
                          ]}
                        >
                          <Input
                            size="large"
                            placeholder="Enter section (e.g. A)"
                          />
                        </Form.Item>
                      </>
                    )
                  }
                </Form.Item>

                {/* ========================= */}
                {/* COLLEGE FIELDS */}
                {/* ========================= */}

                <Form.Item
                  noStyle
                  shouldUpdate={(prev, current) =>
                    prev.institutionType !== current.institutionType
                  }
                >
                  {({ getFieldValue }) =>
                    getFieldValue("institutionType") === "college" && (
                      <>
                        <Form.Item
                          label="Course"
                          name="course"
                          rules={[
                            {
                              required: true,
                              message: "Please enter course",
                            },
                          ]}
                        >
                          <Input
                            size="large"
                            placeholder="e.g. BCA, MCA, BTech"
                          />
                        </Form.Item>

                        <Form.Item
                          label="Department"
                          name="department"
                          rules={[
                            {
                              required: true,
                              message: "Please enter department",
                            },
                          ]}
                        >
                          <Input size="large" placeholder="Enter department" />
                        </Form.Item>

                        <Form.Item
                          label="Semester"
                          name="semester"
                          rules={[
                            {
                              required: true,
                              message: "Please enter semester",
                            },
                          ]}
                        >
                          <Input
                            size="large"
                            placeholder="Enter semester (e.g. 1)"
                          />
                        </Form.Item>
                      </>
                    )
                  }
                </Form.Item>

                {/* STATUS */}
                <Form.Item
                  label="Status"
                  name="status"
                  initialValue="active"
                  rules={[
                    {
                      required: true,
                    },
                  ]}
                >
                  <Select
                    size="large"
                    options={[
                      {
                        value: "active",
                        label: "Active",
                      },
                      {
                        value: "inactive",
                        label: "Inactive",
                      },
                    ]}
                  />
                </Form.Item>
              </div>

              {/* SCHOOL FIELDS */}
              <Form.Item
                noStyle
                shouldUpdate={(prev, current) =>
                  prev.institutionType !== current.institutionType
                }
              >
                {({ getFieldValue }) =>
                  getFieldValue("institutionType") === "school" ? (
                    <div className="grid grid-cols-1 gap-x-5 md:grid-cols-2">
                      <Form.Item
                        label="Class"
                        name="className"
                        rules={[
                          {
                            required: true,
                            message: "Please enter class",
                          },
                        ]}
                      >
                        <Input size="large" placeholder="Enter class" />
                      </Form.Item>

                      <Form.Item
                        label="Section"
                        name="section"
                        rules={[
                          {
                            required: true,
                            message: "Please enter section",
                          },
                        ]}
                      >
                        <Input size="large" placeholder="Enter section" />
                      </Form.Item>
                    </div>
                  ) : null
                }
              </Form.Item>

              {/* COLLEGE FIELDS */}
              <Form.Item
                noStyle
                shouldUpdate={(prev, current) =>
                  prev.institutionType !== current.institutionType
                }
              >
                {({ getFieldValue }) =>
                  getFieldValue("institutionType") === "college" ? (
                    <div className="grid grid-cols-1 gap-x-5 md:grid-cols-2">
                      <Form.Item
                        label="Course"
                        name="course"
                        rules={[
                          {
                            required: true,
                            message: "Please enter course",
                          },
                        ]}
                      >
                        <Input size="large" placeholder="Enter course" />
                      </Form.Item>

                      <Form.Item
                        label="Department"
                        name="department"
                        rules={[
                          {
                            required: true,
                            message: "Please enter department",
                          },
                        ]}
                      >
                        <Input size="large" placeholder="Enter department" />
                      </Form.Item>

                      <Form.Item
                        label="Semester"
                        name="semester"
                        rules={[
                          {
                            required: true,
                            message: "Please enter semester",
                          },
                        ]}
                      >
                        <Input size="large" placeholder="Enter semester" />
                      </Form.Item>
                    </div>
                  ) : null
                }
              </Form.Item>

              {/* PASSWORD */}
              <div className="grid grid-cols-1 gap-x-5 md:grid-cols-2">
                <Form.Item
                  label="Password"
                  name="password"
                  rules={[
                    {
                      required: true,
                      message: "Please enter password",
                    },
                    {
                      min: 6,
                      message: "Password must be at least 6 characters",
                    },
                  ]}
                >
                  <Input.Password size="large" placeholder="Enter password" />
                </Form.Item>

                {/* CONFIRM PASSWORD */}
                <Form.Item
                  label="Confirm Password"
                  name="confirmPassword"
                  dependencies={["password"]}
                  rules={[
                    {
                      required: true,
                      message: "Please confirm password",
                    },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("password") === value) {
                          return Promise.resolve();
                        }

                        return Promise.reject(
                          new Error("Passwords do not match"),
                        );
                      },
                    }),
                  ]}
                >
                  <Input.Password size="large" placeholder="Confirm password" />
                </Form.Item>
              </div>

              {/* FOOTER */}
              <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-5">
                <Button
                  size="large"
                  className="!bg-red-600 !text-white"
                  onClick={() => {
                    form.resetFields();
                    setModalOpen(false);
                  }}
                >
                  Cancel
                </Button>

                <Button
                  type="primary"
                  size="large"
                  className="!bg-blue-600"
                  onClick={() => form.submit()}
                >
                  <Plus size={16} />
                  Add Student
                </Button>
              </div>
            </Form>
          </Modal>
        </div>
      </div>
    </div>
  );
};

export default ManageStudents;
