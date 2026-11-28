import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { BellOutlined } from "@ant-design/icons";
import { Bell, Menu, BookCheck, Clock, X } from "lucide-react";

import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import { createAdminSocket } from "../services/socket";

const API_URL = "http://localhost:5000/api";

const DashboardLayout = ({ role }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  // -----------------------------------------
  // LOAD EXISTING NOTIFICATIONS
  // -----------------------------------------

  const fetchNotifications = async () => {
    if (!user || !["admin", "student"].includes(role)) return;

    try {
      setLoadingNotifications(true);

      const response = await fetch(`${API_URL}/notifications`, {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch notifications");
      }

      const data = await response.json();

      // Supports either an array or { notifications: [...] }
      setNotifications(
        Array.isArray(data)
          ? data
          : data.notifications || []
      );
    } catch (error) {
      console.error("Notification fetch error:", error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  // -----------------------------------------
  // SOCKET.IO CONNECTION
  // ADMIN + STUDENT
  // -----------------------------------------

  useEffect(() => {
    if (!user || !["admin", "student"].includes(role)) return;

    fetchNotifications();

    const socket = createAdminSocket();

    socket.connect();

    socket.on("connect", () => {
      console.log(`${role} connected to Socket.IO`);
    });

    // Receive real-time notification
    socket.on("new_notification", (notification) => {
      console.log("New notification received:", notification);

      setNotifications((previous) => {
        const notificationId = notification._id?.toString();

        // Avoid duplicate notifications
        if (
          previous.some(
            (item) => item._id?.toString() === notificationId
          )
        ) {
          return previous;
        }

        return [notification, ...previous];
      });
    });

    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
    });

    return () => {
      socket.off("connect");
      socket.off("new_notification");
      socket.off("connect_error");

      socket.disconnect();
    };
  }, [role, user?._id]);

  // -----------------------------------------
  // ESCAPE KEY
  // -----------------------------------------

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeSidebar();
        setNotificationOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // -----------------------------------------
  // MOBILE SCROLL
  // -----------------------------------------

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  // -----------------------------------------
  // UNREAD COUNT
  // -----------------------------------------

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  // -----------------------------------------
  // OPEN NOTIFICATION
  // -----------------------------------------

  const handleNotificationClick = async (notification) => {
    const notificationId = notification._id;

    // Close dropdown
    setNotificationOpen(false);

    // Optimistically mark as read
    setNotifications((previous) =>
      previous.map((item) =>
        item._id === notificationId
          ? { ...item, isRead: true }
          : item
      )
    );

    // Mark notification as read in MongoDB
    try {
      await fetch(`${API_URL}/notifications/${notificationId}/read`, {
        method: "PATCH",
        credentials: "include",
      });
    } catch (error) {
      console.error("Mark notification read error:", error);
    }

    // -----------------------------------------
    // ROLE-BASED NAVIGATION
    // -----------------------------------------

    if (role === "admin") {
      navigate("/admin/requests");
    } else if (role === "student") {
      if (notification.type === "penalty") {
        navigate("/student/penalties");
      } else {
        navigate("/student/dashboard");
      }
    }

    // Remove notification from panel after 4 seconds
    setTimeout(() => {
      setNotifications((previous) =>
        previous.filter((item) => item._id !== notificationId)
      );
    }, 4000);
  };

  // -----------------------------------------
  // CLEAR NOTIFICATION PANEL
  // -----------------------------------------

  const handleClearNotifications = () => {
    setNotifications([]);
    setNotificationOpen(false);
  };

  // -----------------------------------------
  // UI
  // -----------------------------------------

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Sidebar */}
      <Sidebar
        role={role}
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      {/* Main Content */}
      <main className="min-w-0 flex-1">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/95 px-3 backdrop-blur-md sm:h-20 sm:px-6 lg:px-8">

          {/* Left Section */}
          <div className="flex min-w-0 items-center gap-3">

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600 active:scale-95 lg:hidden"
            >
              <Menu size={24} />
            </button>

            {/* Page Title */}
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-slate-900 sm:text-lg">
                {role === "admin"
                  ? "Library Administration"
                  : "Student Portal"}
              </h2>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-4">

            {/* Notification Bell - ADMIN + STUDENT */}
            {(role === "admin" || role === "student") && (
              <div className="relative">

                {/* Bell Button */}
                <button
                  type="button"
                  onClick={() =>
                    setNotificationOpen((previous) => !previous)
                  }
                  aria-label="Notifications"
                  aria-expanded={notificationOpen}
                  className="relative rounded-xl p-2.5 text-blue-600 transition hover:bg-blue-100 hover:text-blue-700"
                >
                  <BellOutlined
                    style={{ fontSize: "20px", color: "blue" }}
                  />

                  {/* Unread Count */}
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown */}
                {notificationOpen && (
                  <div className="absolute right-0 top-14 z-50 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
                      <div>
                        <h3 className="font-bold text-slate-900">
                          Notifications
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {unreadCount} unread notifications
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setNotificationOpen(false)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    {/* Notification List */}
                    <div className="max-h-[400px] overflow-y-auto">

                      {loadingNotifications ? (
                        <div className="p-8 text-center text-sm text-slate-500">
                          Loading notifications...
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400">
                            <Bell size={22} />
                          </div>

                          <p className="font-semibold text-slate-700">
                            No notifications
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            New notifications will appear here.
                          </p>
                        </div>
                      ) : (
                        notifications.map((notification) => (
                          <button
                            key={notification._id}
                            type="button"
                            onClick={() =>
                              handleNotificationClick(notification)
                            }
                            className={`flex w-full gap-3 border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${
                              notification.isRead
                                ? "bg-white"
                                : "bg-indigo-50/60"
                            }`}
                          >
                            {/* Icon */}
                            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-100 text-indigo-600">
                              <BookCheck size={20} />
                            </div>

                            {/* Content */}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-semibold text-slate-900">
                                  {notification.title}
                                </p>

                                {!notification.isRead && (
                                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                                )}
                              </div>

                              <p className="mt-1 text-sm leading-5 text-slate-600">
                                {notification.message}
                              </p>

                              <div className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                                <Clock size={12} />

                                {notification.createdAt
                                  ? new Date(
                                      notification.createdAt
                                    ).toLocaleString()
                                  : "Just now"}
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                      <div className="border-t border-slate-100 p-3">
                        <button
                          type="button"
                          onClick={handleClearNotifications}
                          className="w-full rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                        >
                          Clear notification panel
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* User Profile */}
            <div className="flex items-center gap-2 border-l border-slate-200 pl-2 sm:gap-3 sm:pl-4">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-purple-100 text-sm font-bold text-purple-700 sm:h-10 sm:w-10">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div className="hidden min-w-0 sm:block">
                <p className="max-w-40 truncate text-sm font-semibold text-slate-900">
                  {user?.name || "User"}
                </p>

                <p className="text-xs capitalize text-slate-500">
                  {user?.role || role}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <section className="mx-auto min-h-[calc(100vh-72px)] max-w-[1600px] p-3 sm:p-6 lg:p-8">
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default DashboardLayout;