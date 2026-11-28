
import User from "../models/User.js";
import Book from "../models/Book.js";
import BookRequest from "../models/BookRequest.js";
import BorrowRecord from "../models/BorrowRecord.js";

// =============================================
// ADMIN DASHBOARD
// =============================================
export const adminDashboard = async (req, res) => {
  try {
    const today = new Date();
    const sixMonthsAgo = new Date(
      today.getFullYear(),
      today.getMonth() - 5,
      1
    );

    const [
      totalBooks,
      totalStudents,
      availableBooks,
      issuedBooks,
      pendingRequests,
      overdueBooks,
      returnedBooks,
      categoryStats,
      monthlyStats
    ] = await Promise.all([
      Book.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: "$totalCopies" }
          }
        }
      ]),

      User.countDocuments({ role: "student" }),

      Book.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: "$availableCopies" }
          }
        }
      ]),

      BorrowRecord.countDocuments({
        status: "borrowed"
      }),

      BookRequest.countDocuments({
        status: "pending"
      }),

      BorrowRecord.countDocuments({
        status: "borrowed",
        dueDate: { $lt: today }
      }),

      BorrowRecord.countDocuments({
        status: "returned"
      }),

      Book.aggregate([
        {
          $group: {
            _id: "$category",
            count: { $sum: "$totalCopies" }
          }
        }
      ]),

      BorrowRecord.aggregate([
        {
          $match: {
            issueDate: { $gte: sixMonthsAgo }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: "$issueDate" },
              month: { $month: "$issueDate" }
            },
            issued: { $sum: 1 },
            returned: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "returned"] },
                  1,
                  0
                ]
              }
            }
          }
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1
          }
        }
      ])
    ]);

    return res.status(200).json({
      success: true,
      statistics: {
        totalBooks: totalBooks[0]?.total || 0,
        totalStudents,
        availableBooks: availableBooks[0]?.total || 0,
        issuedBooks,
        pendingRequests,
        overdueBooks,
        returnedBooks
      },
      categoryStats,
      monthlyStats
    });

  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load admin dashboard.",
      error: error.message
    });
  }
};


// =============================================
// STUDENT DASHBOARD
// =============================================
export const studentDashboard = async (req, res) => {
  try {
    const studentId = req.user?._id;

    if (!studentId) {
      return res.status(401).json({
        success: false,
        message: "Student authentication required. Please login again."
      });
    }

    const today = new Date();

    const [
      student,
      borrowedBooks,
      returnedBooks,
      overdueBooks,
      pendingRequests,
      upcomingReturns,
      myRequests
    ] = await Promise.all([
      User.findById(studentId)
        .select("name email studentId department"),

      BorrowRecord.countDocuments({
        student: studentId,
        status: "borrowed"
      }),

      BorrowRecord.countDocuments({
        student: studentId,
        status: "returned"
      }),

      BorrowRecord.countDocuments({
        student: studentId,
        status: "borrowed",
        dueDate: { $lt: today }
      }),

      BookRequest.countDocuments({
        student: studentId,
        status: "pending"
      }),

      BorrowRecord.find({
        student: studentId,
        status: "borrowed"
      })
        .populate("book", "title author coverImage")
        .sort({ dueDate: 1 })
        .limit(5)
        .lean(),

      BookRequest.find({
        student: studentId
      })
        .populate("book", "title author isbn coverImage")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean()
    ]);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student account not found."
      });
    }

    return res.status(200).json({
      success: true,

      student: {
        name: student.name,
        email: student.email,
        studentId: student.studentId || "",
        department: student.department || ""
      },

      statistics: {
        borrowedBooks,
        returnedBooks,
        overdueBooks,
        pendingRequests
      },

      upcomingReturns,
      myRequests
    });

  } catch (error) {
    console.error("Student dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load student dashboard.",
      error: error.message
    });
  }
};
