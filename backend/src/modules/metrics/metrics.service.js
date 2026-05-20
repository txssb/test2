import { query } from "../../infrastructure/database.js";

export async function getOverview(userId) {
  const [bookshelfItems, analysisReports, practiceRecords, uploads] = await Promise.all([
    query("select * from bookshelf_items where user_id = $1", [userId]),
    query("select * from analysis_reports where user_id = $1", [userId]),
    query("select * from practice_records where user_id = $1 order by submitted_at desc", [userId]),
    query("select * from uploaded_files where user_id = $1", [userId])
  ]);

  const latestPractice = practiceRecords.rows[0];
  const averageAccuracy = practiceRecords.rows.length
    ? Math.round(practiceRecords.rows.reduce((sum, item) => sum + item.accuracy, 0) / practiceRecords.rows.length)
    : 0;

  return {
    bookshelfCount: bookshelfItems.rowCount,
    uploadCount: uploads.rowCount,
    analysisCount: analysisReports.rowCount,
    practiceCount: practiceRecords.rowCount,
    averageAccuracy,
    latestAccuracy: latestPractice?.accuracy || 0,
    currentStatuses: bookshelfItems.rows.map((item) => ({
      bookId: item.book_id,
      status: item.status
    }))
  };
}

export async function getLogs(userId) {
  const result = await query("select * from reading_logs where user_id = $1 order by created_at desc", [userId]);
  return result.rows.map((item) => ({
    id: item.id,
    userId: item.user_id,
    action: item.action,
    details: item.details,
    createdAt: item.created_at
  }));
}
