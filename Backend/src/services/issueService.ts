import { Types } from "mongoose";
import Issue from "../Schemas/Issue";
import User from "../Schemas/User";
import { getIO } from "../socket";
import { IssueInput } from "../interfaces/issue.interface";
import { analyzeIssue } from "../services/civicIntelligence";
import { detectDuplicate } from "../services/duplicateDetection";
import { NotificationService } from "../services/NotificationService";

export const createIssue = async (
  issueBody: IssueInput,
  userId: Types.ObjectId,
) => {
  const intelligence = analyzeIssue(issueBody);
  const duplicate = await detectDuplicate(issueBody);

  const inserted = await Issue.create({
    ...issueBody,
    ...intelligence,
    ...duplicate,
    timeline: [
      {
        status: "open",
        message: `Report received and routed to ${intelligence.department}.`,
        actor: "Civic Intelligence Engine",
        createdAt: new Date(),
      },
    ],
    reportedBy: userId,
  });

  // Notify citizen
  await NotificationService.createForUsers(
    [userId],
    inserted._id,
    "Issue Created",
    `Your issue "${inserted.title}" has been successfully created and is being reviewed.`,
  );

  // Notify all admins
  const admins = await User.find({ role: "admin" }).select("_id");

  const adminIds = admins.map((admin) => admin._id);

  if (adminIds.length > 0) {
    await NotificationService.createForUsers(
      adminIds,
      inserted._id,
      "New Issue Reported",
      `${inserted.title} has been reported.`,
    );
  }

  // Notify connected clients
  const io = getIO();

  io.to(inserted.reportedBy.toString()).emit("notification");

  // Notify each admin
  adminIds.forEach((id) => {
    io.to(id.toString()).emit("notification");
  });

  return inserted;
};
